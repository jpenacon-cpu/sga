const API_URL = '/api/estudiantes';

document.addEventListener('DOMContentLoaded', () => {
    const studentForm = document.getElementById('studentForm');
    const studentIdInput = document.getElementById('studentId');
    const nombreInput = document.getElementById('nombre');
    const emailInput = document.getElementById('email');
    const carreraInput = document.getElementById('carrera');
    const tableBody = document.getElementById('studentTableBody');
    const message = document.getElementById('message');
    const btnCancelar = document.getElementById('btnCancelar');

    function mostrarMensaje(texto, tipo) {
        if (message) {
            message.textContent = texto;
            message.className = tipo;
        }
    }
    // OBTENER LISTA DE ESTUDIANTES
    async function cargarEstudiantes() {
        try {
            const response = await fetch(API_URL, { credentials: 'same-origin' });

            if (response.status === 401) {
                window.location.href = 'login.html';
                return;
            }

            const estudiantes = await response.json();
            if (!response.ok) throw new Error(estudiantes.message || 'Error al cargar estudiantes');

            renderizarTabla(estudiantes);
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje(error.message, 'error');
        }
    }
}