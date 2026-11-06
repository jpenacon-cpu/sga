const ROLES = Object.freeze({
  ADMIN: 'admin',
  DOCENTE: 'docente',
  ESTUDIANTE: 'estudiante'
});

const ROLES_VALIDOS = Object.values(ROLES);

// Página de inicio de cada rol
const INICIO = {
  admin: '/perfil.html',
  docente: '/docente.html',
  estudiante: '/mis-cursos.html'
};

const inicioPorRol = (rol) => INICIO[rol] || '/mis-cursos.html';

module.exports = { ROLES, ROLES_VALIDOS, inicioPorRol };
