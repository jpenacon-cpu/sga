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
                // Sesión no válida o caducada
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

            // Mostrar información del usuario autenticado
            if (userIdSpan) userIdSpan.textContent = data.data.id;
            if (userEmailSpan) userEmailSpan.textContent = data.data.email;
        } catch (error) {
            console.error('Error:', error);
            if (message) {
                message.textContent = 'Error de conexión con el servidor.';
                message.className = 'error';
            }
        }
    }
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
                } else {
                    if (message) {
                        message.textContent = data.message || 'No se pudo cerrar sesión.';
                        message.className = 'error';
                    }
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

    // Ejecutar al cargar la vista
    loadProfile();
});