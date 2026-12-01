// Utilidades compartidas por todas las páginas
const SGA = (() => {
  // Llamada a la API. Devuelve el JSON si todo bien; lanza Error con el mensaje del servidor si no.
  async function api(url, { method = 'GET', body } = {}) {
    const opciones = { method, credentials: 'same-origin', headers: {} };
    if (body !== undefined) {
      opciones.headers['Content-Type'] = 'application/json';
      opciones.body = JSON.stringify(body);
    }

    const res = await fetch(url, opciones);
    const data = await res.json().catch(() => ({}));

    // Sesión vencida: volver al login (excepto si ya estamos ahí)
    if (res.status === 401 && !window.location.pathname.endsWith('login.html')) {
      window.location.href = 'login.html';
      throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
    }
    if (!res.ok) throw new Error(data.message || 'Ocurrió un error en la solicitud.');
    return data;
  }

  // Muestra un mensaje de error o éxito. Texto vacío = ocultar.
  function mostrarMensaje(el, texto = '', tipo = 'error') {
    if (!el) return;
    el.textContent = texto;
    el.className = 'alert ' + tipo;
    el.hidden = !texto;
  }

  // Crea una celda de tabla con texto seguro (sin innerHTML)
  function celda(texto) {
    const td = document.createElement('td');
    td.textContent = texto ?? '';
    return td;
  }

  // Crea un botón con su acción
  function boton(texto, clase, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = clase;
    b.textContent = texto;
    b.addEventListener('click', onClick);
    return b;
  }

  // Fila de tabla que ocupa todo el ancho con un mensaje
  function filaVacia(texto, columnas) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = columnas;
    td.className = 'vacio';
    td.textContent = texto;
    tr.appendChild(td);
    return tr;
  }

  async function cerrarSesion() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.href = 'login.html';
    }
  }

  return { api, mostrarMensaje, celda, boton, filaVacia, cerrarSesion };
})();
