// Panel del administrador: estudiantes, usuarios y roles, y docentes por curso
document.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);
  const emailEl = $('userEmail');
  const tbody = $('studentTableBody');
  const form = $('studentForm');
  const idInput = $('studentId');
  const nombreInput = $('nombre');
  const emailInput = $('email');
  const carreraInput = $('carrera');
  const btnGuardar = $('btnGuardar');
  const btnCancelar = $('btnCancelar');
  const mensaje = $('mensaje');
  const usuariosBody = $('usuariosBody');
  const mensajeUsuarios = $('mensajeUsuarios');
  const cursosBody = $('cursosBody');
  const mensajeCursos = $('mensajeCursos');

  const ROLES = [
    { valor: 'admin', texto: 'Administrador' },
    { valor: 'docente', texto: 'Docente' },
    { valor: 'estudiante', texto: 'Estudiante' }
  ];

  let docentes = [];

  $('btnLogout').addEventListener('click', SGA.cerrarSesion);

  try {
    const { data } = await SGA.api('/api/rol');
    if (!data.esAdmin) {
      window.location.replace(data.inicio);
      return;
    }
    emailEl.textContent = data.email;
  } catch (err) {
    SGA.mostrarMensaje(mensaje, err.message);
    return;
  }

  cargarEstudiantes();
  cargarUsuarios();
  cargarCursos();

  // ----- Estudiantes (tabla estudiantes) -----
  async function cargarEstudiantes() {
    try {
      const { data } = await SGA.api('/api/estudiantes');
      renderEstudiantes(data);
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  function renderEstudiantes(estudiantes) {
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
      tr.append(SGA.celda(est.id), SGA.celda(est.nombre), SGA.celda(est.email), SGA.celda(est.carrera), acciones);
      tbody.appendChild(tr);
    });
  }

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
      SGA.mostrarMensaje(mensaje, err.message);
    } finally {
      btnGuardar.disabled = false;
    }
  });

  btnCancelar.addEventListener('click', limpiarFormulario);

  async function eliminarEstudiante(est) {
    if (!confirm(`¿Eliminar a ${est.nombre}?`)) return;
    try {
      await SGA.api(`/api/estudiantes/${est.id}`, { method: 'DELETE' });
      SGA.mostrarMensaje(mensaje, 'Estudiante eliminado.', 'success');
      await cargarEstudiantes();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  // ----- Usuarios y roles -----
  function opcion(value, texto) {
    const o = document.createElement('option');
    o.value = value;
    o.textContent = texto;
    return o;
  }

  async function cargarUsuarios() {
    try {
      const { data } = await SGA.api('/api/admin/usuarios');
      docentes = data.filter((u) => u.rol === 'docente');
      renderUsuarios(data);
    } catch (err) {
      SGA.mostrarMensaje(mensajeUsuarios, err.message);
    }
  }

  function renderUsuarios(usuarios) {
    usuariosBody.innerHTML = '';
    if (usuarios.length === 0) {
      usuariosBody.appendChild(SGA.filaVacia('No hay usuarios registrados.', 3));
      return;
    }
    usuarios.forEach((u) => {
      const tr = document.createElement('tr');

      const select = document.createElement('select');
      ROLES.forEach((r) => {
        const o = opcion(r.valor, r.texto);
        o.selected = r.valor === u.rol;
        select.appendChild(o);
      });
      const rolTd = document.createElement('td');
      rolTd.appendChild(select);

      const acc = document.createElement('td');
      acc.appendChild(
        SGA.boton('Guardar', 'btn-primary', async () => {
          try {
            await SGA.api(`/api/admin/usuarios/${u.id}/rol`, {
              method: 'PUT',
              body: { rol: select.value }
            });
            SGA.mostrarMensaje(mensajeUsuarios, 'Rol actualizado.', 'success');
            await Promise.all([cargarUsuarios(), cargarCursos()]);
          } catch (err) {
            SGA.mostrarMensaje(mensajeUsuarios, err.message);
          }
        })
      );

<<<<<<< HEAD
      tr.append(SGA.celda(u.email), rolTd, acc);
      usuariosBody.appendChild(tr);
    });
  }

  // ----- Cursos y docentes -----
  async function cargarCursos() {
    try {
      const { data } = await SGA.api('/api/admin/cursos');
      renderCursos(data);
      if (docentes.length === 0) {
        SGA.mostrarMensaje(
          mensajeCursos,
          'No hay docentes todavía. Cambia el rol de un usuario a Docente en la sección de arriba.',
          'error'
        );
      } else {
        SGA.mostrarMensaje(mensajeCursos, '');
      }
    } catch (err) {
      SGA.mostrarMensaje(mensajeCursos, err.message);
    }
  }

  function renderCursos(cursos) {
    cursosBody.innerHTML = '';
    if (cursos.length === 0) {
      cursosBody.appendChild(SGA.filaVacia('No hay cursos registrados.', 4));
      return;
=======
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
>>>>>>> feature/mejoras-backend
    }
    cursos.forEach((c) => {
      const select = document.createElement('select');
      select.appendChild(opcion('', 'Sin docente'));
      docentes.forEach((d) => select.appendChild(opcion(String(d.id), d.email)));
      select.value = c.docente_id ? String(c.docente_id) : '';

<<<<<<< HEAD
      const selTd = document.createElement('td');
      selTd.appendChild(select);

      const acc = document.createElement('td');
      acc.appendChild(
        SGA.boton('Guardar', 'btn-primary', async () => {
          try {
            await SGA.api(`/api/admin/cursos/${c.id}/docente`, {
              method: 'PUT',
              body: { docenteId: select.value === '' ? null : Number(select.value) }
            });
            SGA.mostrarMensaje(mensajeCursos, 'Docente asignado.', 'success');
            cargarCursos();
          } catch (err) {
            SGA.mostrarMensaje(mensajeCursos, err.message);
          }
        })
      );

      cursosBody.appendChild(tr(c.codigo, c.nombre, selTd, acc));
    });
  }

  function tr(...celdas) {
    const fila = document.createElement('tr');
    celdas.forEach((c) => fila.appendChild(typeof c === 'string' ? SGA.celda(c) : c));
    return fila;
  }
});
=======
    loadProfile();
});
>>>>>>> feature/mejoras-backend
