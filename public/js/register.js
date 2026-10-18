document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const message = document.getElementById('message');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
if (password !== confirmPassword) {
                message.textContent = 'Las contraseñas no coinciden.';
                message.className = 'error';
                return;
            }

            try {
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    message.textContent = data.message || 'Error en el registro.';
                    message.className = 'error';
                    return;
                }

                message.textContent = '¡Registro exitoso! Redirigiendo al login...';
                message.className = 'success';

                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } catch (error) {
                console.error('Error:', error);
                message.textContent = 'Error de conexión con el servidor.';
                message.className = 'error';
            }
        });
    }
});           