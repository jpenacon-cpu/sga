document.addEventListener('DOMContentLoaded', () => {
    const userIdSpan = document.getElementById('userId');
    const userEmailSpan = document.getElementById('userEmail');
    const message = document.getElementById('message');
    const logoutButton = document.getElementById('logoutButton');

    async function loadProfile() {
        try {
            const response = await fetch('/api/perfil', {
                method: 'GET',
                credentials: 'same-origin'
            });

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                if (message) {
                    message.textContent = data.message || 'No se pudo cargar el perfil.';
                    message.className = 'error';
                }
                return;
            }

            // Mostrar información del usuario y su rol
            if (userIdSpan) userIdSpan.textContent = data.data.id;
            if (userEmailSpan) {
                userEmailSpan.textContent = `${data.data.email} (${data.data.rol})`;
            }

            // Solo si es administrador, cargamos la tabla para retirar estudiantes
            if (data.data.rol === 'administrador') {
                cargarInscripcionesAdmin();
            }
        } catch (error) {
            console.error('Error:', error);
            if (message) {
                message.textContent = 'Error de conexión con el servidor.';
                message.className = 'error';
            }
        }
    }

    async function cargarInscripcionesAdmin() {
        const panel = document.getElementById('panelAdminInscripciones');
        const tbody = document.getElementById('tablaInscripcionesAdmin');
        if (!panel || !tbody) return;

        try {
            const response = await fetch('/api/inscripciones/todas', {
                credentials: 'same-origin'
            });
            if (!response.ok) return;

            panel.style.display = 'block';
            const inscripciones = await response.json();
            tbody.innerHTML = '';

            if (inscripciones.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5">No hay estudiantes matriculados en cursos.</td></tr>';
                return;
            }

            inscripciones.forEach(ins => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${ins.id}</td>
                    <td>${ins.estudiante_email}</td>
                    <td>${ins.codigo}</td>
                    <td>${ins.curso_nombre}</td>
                    <td>
                        <button class="btn-eliminar" onclick="retirarDeCurso(${ins.id}, '${ins.estudiante_email}', '${ins.curso_nombre}')">
                            Retirar del curso
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } catch (error) {
            console.error('Error al cargar inscripciones:', error);
        }
    }

    window.retirarDeCurso = async (id, email, curso) => {
        if (!confirm(`¿Seguro que deseas retirar a ${email} del curso "${curso}"?`)) return;

        try {
            const response = await fetch(`/api/inscripciones/${id}`, {
                method: 'DELETE',
                credentials: 'same-origin'
            });
            const data = await response.json();

            const msg = document.getElementById('mensajeInscripciones');
            if (!response.ok) throw new Error(data.message);

            if (msg) {
                msg.textContent = data.message;
                msg.className = 'alert-message success';
            }
            cargarInscripcionesAdmin();
        } catch (error) {
            alert(error.message || 'Error al retirar al estudiante.');
        }
    };

    if (logoutButton) {
        logoutButton.addEventListener('click', async () => {
            try {
                const response = await fetch('/api/auth/logout', {
                    method: 'POST',
                    credentials: 'same-origin'
                });

                const data = await response.json();

                if (response.ok) {
                    window.location.href = 'login.html';
                } else if (message) {
                    message.textContent = data.message || 'No se pudo cerrar sesión.';
                    message.className = 'error';
                }
            } catch (error) {
                console.error('Error:', error);
                if (message) {
                    message.textContent = 'Error al cerrar sesión.';
                    message.className = 'error';
                }
            }
        });
    }

    loadProfile();
});