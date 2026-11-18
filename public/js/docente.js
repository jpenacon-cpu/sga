// Panel del docente: cursos asignados, actividades y calificaciones
document.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);
  const emailEl = $('userEmail');
  const cursosBody = $('cursosBody');
  const tituloActividades = $('tituloActividades');
  const actividadForm = $('actividadForm');
  const actividadesBody = $('actividadesBody');
  const tituloCalificaciones = $('tituloCalificaciones');
  const calificacionesBody = $('calificacionesBody');
  const mensaje = $('mensaje');

  let cursoActual = null;
  let actividadActual = null;

  $('btnLogout').addEventListener('click', SGA.cerrarSesion);

  try {
    const { data } = await SGA.api('/api/rol');
    if (data.rol !== 'docente') {
      window.location.replace(data.inicio);
      return;
    }
    emailEl.textContent = data.email;
  } catch (err) {
    SGA.mostrarMensaje(mensaje, err.message);
    return;
  }

  actividadForm.addEventListener('submit', crearActividad);
  cargarCursos();

  // ----- Cursos -----
  async function cargarCursos() {
    try {
      const { data } = await SGA.api('/api/docente/cursos');
      renderCursos(data);
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  function renderCursos(cursos) {
    cursosBody.innerHTML = '';
    if (cursos.length === 0) {
      cursosBody.appendChild(
        SGA.filaVacia('No tienes cursos asignados. Pide al administrador que te asigne uno.', 4)
      );
      return;
    }
    cursos.forEach((c) => {
      const tr = document.createElement('tr');
      const acc = document.createElement('td');
      acc.appendChild(SGA.boton('Gestionar', 'btn-primary', () => seleccionarCurso(c)));
      tr.append(SGA.celda(c.codigo), SGA.celda(c.nombre), SGA.celda(c.estudiantes), acc);
      cursosBody.appendChild(tr);
    });
  }

  function seleccionarCurso(curso) {
    cursoActual = curso;
    actividadActual = null;
    tituloActividades.textContent = `Actividades · ${curso.nombre}`;
    tituloCalificaciones.textContent = 'Calificaciones';
    calificacionesBody.innerHTML = '';
    calificacionesBody.appendChild(SGA.filaVacia('Selecciona una actividad para calificar.', 6));
    cargarActividades();
  }

  // ----- Actividades -----
  async function cargarActividades() {
    if (!cursoActual) return;
    try {
      const { data } = await SGA.api(`/api/docente/cursos/${cursoActual.id}/actividades`);
      renderActividades(data);
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  function renderActividades(lista) {
    actividadesBody.innerHTML = '';
    if (lista.length === 0) {
      actividadesBody.appendChild(SGA.filaVacia('Aún no hay actividades en este curso.', 6));
      return;
    }
    lista.forEach((a) => {
      const tr = document.createElement('tr');
      const acc = document.createElement('td');
      acc.className = 'acciones';
      acc.append(
        SGA.boton('Calificar', 'btn-primary', () => cargarCalificaciones(a)),
        SGA.boton('Eliminar', 'btn-danger', () => eliminarActividad(a))
      );
      tr.append(
        SGA.celda(a.titulo),
        SGA.celda(a.fecha_limite || 'Sin límite'),
        SGA.celda(a.puntaje_max),
        SGA.celda(a.entregas),
        SGA.celda(a.calificadas),
        acc
      );
      actividadesBody.appendChild(tr);
    });
  }

  async function crearActividad(e) {
    e.preventDefault();
    if (!cursoActual) {
      SGA.mostrarMensaje(mensaje, 'Primero selecciona un curso con "Gestionar".');
      return;
    }
    const body = {
      titulo: $('titulo').value.trim(),
      descripcion: $('descripcion').value.trim(),
      fecha_limite: $('fechaLimite').value || null,
      puntaje_max: $('puntajeMax').value
    };
    try {
      await SGA.api(`/api/docente/cursos/${cursoActual.id}/actividades`, { method: 'POST', body });
      SGA.mostrarMensaje(mensaje, 'Actividad creada.', 'success');
      actividadForm.reset();
      $('puntajeMax').value = 20;
      cargarActividades();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  // ----- Calificaciones -----
  async function cargarCalificaciones(actividad) {
    try {
      const { data } = await SGA.api(`/api/docente/actividades/${actividad.id}/calificaciones`);
      actividadActual = data.actividad;
      tituloCalificaciones.textContent =
        `Calificaciones · ${data.actividad.titulo} (máximo ${data.actividad.puntaje_max})`;
      renderCalificaciones(data.estudiantes);
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  function renderCalificaciones(estudiantes) {
    calificacionesBody.innerHTML = '';
    if (estudiantes.length === 0) {
      calificacionesBody.appendChild(
        SGA.filaVacia('No hay estudiantes matriculados en este curso.', 6)
      );
      return;
    }

    estudiantes.forEach((est) => {
      const tr = document.createElement('tr');

      const entrega = document.createElement('td');
      entrega.className = 'entrega';
      entrega.textContent = est.contenido || 'Sin entrega';
      if (!est.contenido) entrega.classList.add('muted');

      const notaTd = document.createElement('td');
      const nota = document.createElement('input');
      nota.type = 'number';
      nota.min = '0';
      nota.max = String(actividadActual.puntaje_max);
      nota.step = '0.5';
      nota.className = 'nota-input';
      nota.value = est.nota ?? '';
      nota.setAttribute('aria-label', `Nota de ${est.email}`);
      notaTd.appendChild(nota);

      const comTd = document.createElement('td');
      const comentario = document.createElement('input');
      comentario.type = 'text';
      comentario.maxLength = 500;
      comentario.className = 'comentario-input';
      comentario.value = est.comentario ?? '';
      comentario.setAttribute('aria-label', `Comentario para ${est.email}`);
      comTd.appendChild(comentario);

      const acc = document.createElement('td');
      acc.appendChild(
        SGA.boton('Guardar', 'btn-primary', () =>
          guardarCalificacion(est.estudiante_id, nota, comentario)
        )
      );

      tr.append(SGA.celda(est.email), entrega, SGA.celda(est.entregado_en || '—'), notaTd, comTd, acc);
      calificacionesBody.appendChild(tr);
    });
  }

  async function guardarCalificacion(estudianteId, notaInput, comentarioInput) {
    const nota = notaInput.value === '' ? null : Number(notaInput.value);
    try {
      await SGA.api(
        `/api/docente/actividades/${actividadActual.id}/calificaciones/${estudianteId}`,
        { method: 'PUT', body: { nota, comentario: comentarioInput.value.trim() } }
      );
      SGA.mostrarMensaje(mensaje, 'Calificación guardada.', 'success');
      cargarCalificaciones({ id: actividadActual.id });
      cargarActividades();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }
    async function eliminarActividad(a) {
    if (!confirm(`¿Eliminar "${a.titulo}"? Se borrarán también sus entregas y notas.`)) return;
    try {
      await SGA.api(`/api/docente/actividades/${a.id}`, { method: 'DELETE' });
      SGA.mostrarMensaje(mensaje, 'Actividad eliminada.', 'success');
      if (actividadActual && actividadActual.id === a.id) {
        actividadActual = null;
        tituloCalificaciones.textContent = 'Calificaciones';
        calificacionesBody.innerHTML = '';
        calificacionesBody.appendChild(SGA.filaVacia('Selecciona una actividad para calificar.', 6));
      }
      cargarActividades();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }
});
