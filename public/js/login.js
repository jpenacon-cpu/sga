document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const message = document.getElementById('message');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const rol = document.getElementById('rol').value;

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify({ email, password, rol })
                });

                const data = await response.json();

                if (!response.ok) {
                    message.textContent = data.message || 'Credenciales inválidas.';
                    message.className = 'alert-message error';
                    return;
                }

                window.location.href = 'perfil.html';
            } catch (error) {
                console.error('Error:', error);
                message.textContent = 'Error de conexión con el servidor.';
                message.className = 'alert-message error';
            }
        });
    }
});