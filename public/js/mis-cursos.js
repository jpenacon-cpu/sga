// Panel del estudiante: ver sus cursos, inscribirse y retirarse
document.addEventListener('DOMContentLoaded', async () => {
  const emailEl = document.getElementById('userEmail');
  const totalEl = document.getElementById('totalInscritos');
  const misBody = document.getElementById('misCursosBody');
  const catalogoBody = document.getElementById('catalogoBody');
  const mensaje = document.getElementById('mensaje');

  document.getElementById('btnLogout').addEventListener('click', SGA.cerrarSesion);

  // 1. Confirmar rol: el admin no debe ver esta página
  try {
    const { data } = await SGA.api('/api/rol');
    if (data.esAdmin) {
      window.location.replace(data.inicio);
      return;
    }
    emailEl.textContent = data.email;
  } catch (err) {
    SGA.mostrarMensaje(mensaje, err.message, 'error');
    return;
  }

  // 2. Cargar cursos del estudiante y catálogo
  async function cargar() {
    try {
      const [mis, catalogo] = await Promise.all([
        SGA.api('/api/mis-cursos'),
        SGA.api('/api/cursos')
      ]);
      totalEl.textContent = mis.data.length;
      renderMisCursos(mis.data);
      renderCatalogo(catalogo.data.filter((c) => !c.inscrito));
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message, 'error');
    }
  }

  function filaCurso(curso, boton) {
    const tr = document.createElement('tr');
    const accion = document.createElement('td');
    accion.appendChild(boton);
    tr.append(
      SGA.celda(curso.codigo),
      SGA.celda(curso.nombre),
      SGA.celda(curso.docente),
      SGA.celda(curso.creditos),
      accion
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
      catalogoBody.appendChild(SGA.filaVacia('Ya estás inscrito en todos los cursos disponibles.', 5));
      return;
    }
    cursos.forEach((c) => {
      catalogoBody.appendChild(
        filaCurso(c, SGA.boton('Inscribirme', 'btn-primary', () => cambiarInscripcion(c, 'POST')))
      );
    });
  }

  // 3. Inscribirse o retirarse
  async function cambiarInscripcion(curso, metodo) {
    try {
      await SGA.api(`/api/cursos/${curso.id}/inscribir`, { method: metodo });
      const texto = metodo === 'POST'
        ? `Te inscribiste en ${curso.nombre}.`
        : `Retiraste ${curso.nombre}.`;
      SGA.mostrarMensaje(mensaje, texto, 'success');
      await cargar();
    } catch (err) {
      SGA.mostrarMensaje(mensaje, err.message, 'error');
    }
  }

  cargar();
});
