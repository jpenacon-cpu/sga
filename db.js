const { Pool } = require('pg');
require('dotenv').config();

// Configuración del Pool de conexiones utilizando las variables de entorno
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT)
});

module.exports = pool;