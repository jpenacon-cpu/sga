document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  const mensaje = document.getElementById('mensaje');
  const boton = document.getElementById('btnRegister');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmacion = document.getElementById('confirmPassword').value;

    if (password !== confirmacion) {
      SGA.mostrarMensaje(mensaje, 'Las contraseñas no coinciden.', 'error');
      return;
    }
    if (password.length < 6) {
      SGA.mostrarMensaje(mensaje, 'La contraseña debe tener al menos 6 caracteres.', 'error');
      return;
    }

    boton.disabled = true;
    try {
      await SGA.api('/api/auth/register', { method: 'POST', body: { email, password } });
      SGA.mostrarMensaje(mensaje, 'Cuenta creada. Redirigiendo al inicio de sesión…', 'success');
      setTimeout(() => { window.location.href = 'login.html'; }, 1500);
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message, 'error');
      boton.disabled = false;
    }
  });
});
