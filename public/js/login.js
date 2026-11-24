document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('loginForm');
  const mensaje = document.getElementById('mensaje');
  const boton = document.getElementById('btnLogin');

<<<<<<< HEAD
  // Si ya hay sesión activa, enviar directo al panel que le corresponde
  try {
    const res = await fetch('/api/rol', { credentials: 'same-origin' });
    if (res.ok) {
      const { data } = await res.json();
      window.location.replace(data.inicio);
      return;
=======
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
>>>>>>> feature/mejoras-backend
    }
  } catch (_) {
    // Sin conexión o sin sesión: se queda en el login
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
      SGA.mostrarMensaje(mensaje, 'Completa tu correo y contraseña.', 'error');
      return;
    }

    boton.disabled = true;
    try {
      const { data } = await SGA.api('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      });
      SGA.mostrarMensaje(mensaje, 'Inicio de sesión correcto. Redirigiendo…', 'success');
      // Admin -> perfil.html | Estudiante -> mis-cursos.html (lo decide el servidor)
      setTimeout(() => { window.location.href = data.inicio; }, 600);
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message, 'error');
      boton.disabled = false;
    }
  });
});
