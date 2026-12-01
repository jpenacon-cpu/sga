// Uso: npm run crear-admin -- correo@ejemplo.com contraseña
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/database');

(async () => {
  const [email, password] = process.argv.slice(2);

  if (!email || !password || password.length < 6) {
    console.log('Uso: npm run crear-admin -- correo@ejemplo.com contraseña (mínimo 6 caracteres)');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);
  const r = await db.query(
    `INSERT INTO usuarios (email, password, rol) VALUES ($1, $2, 'admin')
     ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password, rol = 'admin'
     RETURNING id, email, rol`,
    [email.trim().toLowerCase(), hash]
  );
  console.log('Administrador listo:', r.rows[0]);
  await db.end();
})().catch(async (err) => {
  console.error('Error:', err.message);
  await db.end();
  process.exit(1);
});
