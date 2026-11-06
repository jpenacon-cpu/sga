// Panel del estudiante: sus cursos, sus actividades con entrega y nota
document.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);
  const emailEl = $('userEmail');
  const totalEl = $('totalInscritos');
  const totalCalEl = $('totalCalificadas');
  const actividadesBody = $('actividadesBody');
  const misBody = $('misCursosBody');
  const catalogoBody = $('catalogoBody');
  const mensaje = $('mensaje');

  $('btnLogout').addEventListener('click', SGA.cerrarSesion);

  try {
    const { data } = await SGA.api('/api/rol');
    if (data.rol !== 'estudiante') {
      window.location.replace(data.inicio);
      return;
    }
    emailEl.textContent = data.email;
  } catch (err) {
    SGA.mostrarMensaje(mensaje, err.message);
    return;
  }

  cargar();

  async function cargar() {
    try {
      const [mis, catalogo, actividades] = await Promise.all([
        SGA.api('/api/mis-cursos'),
        SGA.api('/api/cursos'),
        SGA.api('/api/mis-actividades')
      ]);
      totalEl.textContent = mis.data.length;
      totalCalEl.textContent = actividades.data.filter((a) => a.nota !== null).length;
      renderActividades(actividades.data);
      renderMisCursos(mis.data);
      renderCatalogo(catalogo.data.filter((c) => !c.inscrito));
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  // ----- Actividades y notas -----
  function renderActividades(lista) {
    actividadesBody.innerHTML = '';
    if (lista.length === 0) {
      actividadesBody.appendChild(
        SGA.filaVacia('Aún no tienes actividades. Inscríbete en un curso para verlas.', 6)
      );
      return;
    }

    lista.forEach((a) => {
      const tr = document.createElement('tr');

      // Entrega: campo + botón (bloqueado si la fecha ya venció)
      const tdEntrega = document.createElement('td');
      const grupo = document.createElement('div');
      grupo.className = 'entrega-form';
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 5000;
      input.value = a.contenido ?? '';
      input.placeholder = 'Texto o enlace de tu entrega';
      input.setAttribute('aria-label', `Entrega de ${a.titulo}`);
      const btn = SGA.boton(a.contenido ? 'Actualizar' : 'Enviar', 'btn-primary', () =>
        entregar(a.actividad_id, input.value)
      );
      if (a.vencida) {
        input.disabled = true;
        btn.disabled = true;
        btn.textContent = 'Cerrada';
      }
      grupo.append(input, btn);
      tdEntrega.appendChild(grupo);

      const notaTexto = a.nota === null ? 'Pendiente' : `${a.nota} / ${a.puntaje_max}`;

      tr.append(
        SGA.celda(a.curso),
        SGA.celda(a.titulo),
        SGA.celda(a.fecha_limite || 'Sin límite'),
        tdEntrega,
        SGA.celda(notaTexto),
        SGA.celda(a.comentario || '—')
      );
      actividadesBody.appendChild(tr);
    });
  }

  async function entregar(actividadId, contenido) {
    try {
      await SGA.api(`/api/actividades/${actividadId}/entrega`, {
        method: 'POST',
        body: { contenido: contenido.trim() }
      });
      SGA.mostrarMensaje(mensaje, 'Entrega registrada.', 'success');
      cargar();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }

  // ----- Cursos -----
  function filaCurso(curso, boton) {
    const tr = document.createElement('tr');
    const acc = document.createElement('td');
    acc.appendChild(boton);
    tr.append(
      SGA.celda(curso.codigo),
      SGA.celda(curso.nombre),
      SGA.celda(curso.docente || 'Sin asignar'),
      SGA.celda(curso.creditos),
      acc
    );
    return tr;
  }

  function renderMisCursos(cursos) {
    misBody.innerHTML = '';
    if (cursos.length === 0) {
      misBody.appendChild(SGA.filaVacia('Aún no estás inscrito en ningún curso.', 5));
      return;
    }
    cursos.forEach((c) => {
      misBody.appendChild(
        filaCurso(c, SGA.boton('Retirarme', 'btn-danger', () => cambiarInscripcion(c, 'DELETE')))
      );
    });
  }

  function renderCatalogo(cursos) {
    catalogoBody.innerHTML = '';
    if (cursos.length === 0) {
      catalogoBody.appendChild(
        SGA.filaVacia('Ya estás inscrito en todos los cursos disponibles.', 5)
      );
      return;
    }
    cursos.forEach((c) => {
      catalogoBody.appendChild(
        filaCurso(c, SGA.boton('Inscribirme', 'btn-primary', () => cambiarInscripcion(c, 'POST')))
      );
    });
  }

  async function cambiarInscripcion(curso, metodo) {
    try {
      await SGA.api(`/api/cursos/${curso.id}/inscribir`, { method: metodo });
      const texto = metodo === 'POST'
        ? `Te inscribiste en ${curso.nombre}.`
        : `Retiraste ${curso.nombre}.`;
      SGA.mostrarMensaje(mensaje, texto, 'success');
      cargar();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message);
    }
  }
});
