const ROLES = Object.freeze({
  ADMIN: 'admin',
  ESTUDIANTE: 'estudiante'
});

// Panel al que debe entrar cada rol después de iniciar sesión
const inicioPorRol = (rol) => (rol === ROLES.ADMIN ? '/perfil.html' : '/mis-cursos.html');

module.exports = { ROLES, inicioPorRol };
