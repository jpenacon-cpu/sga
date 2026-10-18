document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const message = document.getElementById('message');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    message.textContent = data.message || 'Credenciales inválidas.';
                    message.className = 'error';
                    return;
                }

                message.textContent = '¡Login exitoso! Redirigiendo al perfil...';
                message.className = 'success';

                setTimeout(() => {
                    window.location.href = 'perfil.html';
                }, 1000);
            } catch (error) {
                console.error('Error:', error);
                message.textContent = 'Error de conexión con el servidor.';
                message.className = 'error';
            }
        });
    }
});