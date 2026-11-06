const API_URL = '/api/estudiantes';

document.addEventListener('DOMContentLoaded', () => {
    const studentForm = document.getElementById('studentForm');
    const studentIdInput = document.getElementById('studentId');
    const nombreInput = document.getElementById('nombre');
    const emailInput = document.getElementById('email');
    const carreraInput = document.getElementById('carrera');
    const tableBody = document.getElementById('studentTableBody');
    const message = document.getElementById('message');
    const btnCancelar = document.getElementById('btnCancelar');

    function mostrarMensaje(texto, tipo) {
        if (message) {
            message.textContent = texto;
            message.className = tipo;
        }
    }
    // OBTENER LISTA DE ESTUDIANTES
    async function cargarEstudiantes() {
        try {
            const response = await fetch(API_URL, { credentials: 'same-origin' });

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const estudiantes = await response.json();
            if (!response.ok) throw new Error(estudiantes.message || 'Error al cargar estudiantes');

            renderizarTabla(estudiantes);
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje(error.message, 'error');
        }
    }
    //RENDERIZAR TABLA CON DOM
    function renderizarTabla(estudiantes) {
    if (!tableBody) return;
    tableBody.innerHTML = '';

    if (estudiantes.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5">No hay estudiantes registrados.</td></tr>';
        return;
    }

    // Consultar si el usuario actual tiene permisos de administrador
    const userRol = localStorage.getItem('userRol');
    const esAdmin = (userRol === 'admin');

    // Ocultar o mostrar el encabezado "Acciones" en la tabla
    const thAcciones = document.querySelector('th.col-acciones') || document.querySelectorAll('th')[4];
    if (thAcciones) {
        thAcciones.style.display = esAdmin ? '' : 'none';
    }

    estudiantes.forEach(est => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${est.id}</td>
            <td>${est.nombre}</td>
            <td>${est.email}</td>
            <td>${est.carrera}</td>
            ${esAdmin ? `
            <td class="col-acciones">
                <button class="btn-editar" data-id="${est.id}">Editar</button>
                <button class="btn-eliminar danger" data-id="${est.id}">Eliminar</button>
            </td>
            ` : ''}
        `;
        tableBody.appendChild(row);
    });

    if (esAdmin) {
        asignarEventosBotones();
    }
    }

    //REGISTRAR O ACTUALIZAR
    if (studentForm) {
        studentForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const id = studentIdInput.value;
            const bodyData = {
                nombre: nombreInput.value.trim(),
                email: emailInput.value.trim(),
                carrera: carreraInput.value.trim()
            };

            const isEdit = Boolean(id);
            const url = isEdit ? `${API_URL}/${id}` : API_URL;
            const method = isEdit ? 'PUT' : 'POST';

            try {
                const response = await fetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify(bodyData)
                });

                const data = await response.json();
                if (!response.ok) throw new Error(data.message || 'Error al guardar datos');

                mostrarMensaje(isEdit ? 'Estudiante actualizado' : 'Estudiante registrado', 'success');
                limpiarFormulario();
                cargarEstudiantes();
            } catch (error) {
                console.error('Error:', error);
                mostrarMensaje(error.message, 'error');
            }
        });
    }
    //ACCIONES DE TABLA (EDITAR Y ELIMINAR)
    function asignarEventosBotones() {
        document.querySelectorAll('.btn-editar').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.target.getAttribute('data-id');
                try {
                    const response = await fetch(`${API_URL}/${id}`, { credentials: 'same-origin' });
                    const est = await response.json();

                    if (response.ok) {
                        studentIdInput.value = est.id;
                        nombreInput.value = est.nombre;
                        emailInput.value = est.email;
                        carreraInput.value = est.carrera;
                        if (btnCancelar) btnCancelar.hidden = false;
                    }
                } catch (error) {
                    mostrarMensaje('No se pudo cargar los datos para edición', 'error');
                }
            });
        });

        document.querySelectorAll('.btn-eliminar').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (!confirm('¿Desea eliminar este estudiante?')) return;

                try {
                    const response = await fetch(`${API_URL}/${id}`, {
                        method: 'DELETE',
                        credentials: 'same-origin'
                    });

                    const data = await response.json();
                    if (!response.ok) throw new Error(data.message || 'Error al eliminar');

                    mostrarMensaje('Estudiante eliminado', 'success');
                    cargarEstudiantes();
                } catch (error) {
                    mostrarMensaje(error.message, 'error');
                }
            });
        });
    }

    function limpiarFormulario() {
        if (studentForm) studentForm.reset();
        if (studentIdInput) studentIdInput.value = '';
        if (btnCancelar) btnCancelar.hidden = true;
    }

    if (btnCancelar) {
        btnCancelar.addEventListener('click', limpiarFormulario);
    }

    cargarEstudiantes();
});