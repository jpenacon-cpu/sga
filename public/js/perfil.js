// Panel del administrador: gestiona estudiantes (ver, registrar, editar, eliminar)
document.addEventListener('DOMContentLoaded', async () => {
  const emailEl = document.getElementById('userEmail');
  const tbody = document.getElementById('studentTableBody');
  const form = document.getElementById('studentForm');
  const idInput = document.getElementById('studentId');
  const nombreInput = document.getElementById('nombre');
  const emailInput = document.getElementById('email');
  const carreraInput = document.getElementById('carrera');
  const btnGuardar = document.getElementById('btnGuardar');
  const btnCancelar = document.getElementById('btnCancelar');
  const mensaje = document.getElementById('mensaje');

  document.getElementById('btnLogout').addEventListener('click', SGA.cerrarSesion);

  // 1. Confirmar que la sesión es de administrador
  try {
    const { data } = await SGA.api('/api/rol');
    if (!data.esAdmin) {
      window.location.replace(data.inicio);
      return;
    }
    emailEl.textContent = data.email;
  } catch (err) {
    SGA.mostrarMensaje(mensaje, err.message, 'error');
    return;
  }

  // 2. Cargar estudiantes
  async function cargarEstudiantes() {
    try {
      const { data } = await SGA.api('/api/estudiantes');
      renderTabla(data);
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message, 'error');
    }
  }

  function renderTabla(estudiantes) {
    tbody.innerHTML = '';
    if (estudiantes.length === 0) {
      tbody.appendChild(SGA.filaVacia('No hay estudiantes registrados.', 5));
      return;
    }

    estudiantes.forEach((est) => {
      const tr = document.createElement('tr');
      const acciones = document.createElement('td');
      acciones.className = 'acciones';
      acciones.append(
        SGA.boton('Editar', 'btn-ghost', () => cargarEnFormulario(est)),
        SGA.boton('Eliminar', 'btn-danger', () => eliminarEstudiante(est))
      );

      tr.append(
        SGA.celda(est.id),
        SGA.celda(est.nombre),
        SGA.celda(est.email),
        SGA.celda(est.carrera),
        acciones
      );
      tbody.appendChild(tr);
    });
  }

  // 3. Formulario: registrar o actualizar
  function cargarEnFormulario(est) {
    idInput.value = est.id;
    nombreInput.value = est.nombre;
    emailInput.value = est.email;
    carreraInput.value = est.carrera;
    btnGuardar.textContent = 'Actualizar';
    btnCancelar.hidden = false;
    SGA.mostrarMensaje(mensaje, '');
    nombreInput.focus();
  }

  function limpiarFormulario() {
    form.reset();
    idInput.value = '';
    btnGuardar.textContent = 'Registrar';
    btnCancelar.hidden = true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = idInput.value;
    const body = {
      nombre: nombreInput.value.trim(),
      email: emailInput.value.trim(),
      carrera: carreraInput.value.trim()
    };

    btnGuardar.disabled = true;
    try {
      if (id) {
        await SGA.api(`/api/estudiantes/${id}`, { method: 'PUT', body });
        SGA.mostrarMensaje(mensaje, 'Estudiante actualizado.', 'success');
      } else {
        await SGA.api('/api/estudiantes', { method: 'POST', body });
        SGA.mostrarMensaje(mensaje, 'Estudiante registrado.', 'success');
      }
      limpiarFormulario();
      await cargarEstudiantes();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message, 'error');
    } finally {
      btnGuardar.disabled = false;
    }
  });

  btnCancelar.addEventListener('click', limpiarFormulario);

  // 4. Eliminar
  async function eliminarEstudiante(est) {
    if (!confirm(`¿Eliminar a ${est.nombre}?`)) return;
    try {
      await SGA.api(`/api/estudiantes/${est.id}`, { method: 'DELETE' });
      SGA.mostrarMensaje(mensaje, 'Estudiante eliminado.', 'success');
      await cargarEstudiantes();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message, 'error');
    }
  }

  cargarEstudiantes();
});
