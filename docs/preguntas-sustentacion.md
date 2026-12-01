# Preguntas de sustentación — respuestas de referencia

1. **¿Cómo se realiza una petición desde JavaScript hacia el backend?**
   Con `fetch` en `frontend/js/common.js`: la función `SGA.api(url, {method, body})` envía JSON con `Content-Type: application/json` y la cookie de sesión (`credentials: 'same-origin'`).

2. **¿Qué función cumple Express?**
   Es el framework del servidor: define las rutas (`routes/`), ejecuta los middleware (sesiones, seguridad, roles) y envía las respuestas. El punto de entrada es `backend/server.js`.

3. **¿Qué diferencia existe entre GET, POST, PUT y DELETE?**
   GET consulta, POST crea, PUT actualiza y DELETE elimina. Ejemplos del proyecto: `GET /api/mis-cursos`, `POST /api/cursos/:id/inscribir`, `PUT /api/admin/usuarios/:id/rol`, `DELETE /api/docente/actividades/:id`.

4. **¿Cómo se conecta el backend con PostgreSQL?**
   Con el paquete `pg` y un pool de conexiones definido en `backend/config/database.js`. La cadena de conexión está en la variable `DATABASE_URL`.

5. **¿Qué función cumplen las claves primarias y foráneas?**
   La clave primaria identifica cada fila (por ejemplo, `usuarios.id`). La clave foránea mantiene la integridad: `actividades.curso_id` solo puede apuntar a un curso existente, y `ON DELETE CASCADE` borra las dependencias.

6. **¿Cómo se implementa una consulta parametrizada?**
   Se usan marcadores `$1`, `$2`, … y los valores se pasan aparte: `db.query('SELECT ... WHERE email = $1', [email])`. Así el texto del usuario nunca se interpreta como SQL.

7. **¿Cómo se utiliza Fetch API para recuperar información?**
   Con `await fetch(url)`, luego `res.json()` y la lectura de `data`. Ver `frontend/js/mis-cursos.js`, función `cargar()`, que usa `Promise.all` para pedir tres endpoints a la vez.

8. **¿Qué función cumple Supabase en el proyecto?**
   Aloja la base PostgreSQL en la nube, con su panel SQL y copias de seguridad. La aplicación solo necesita `DATABASE_URL` para conectarse.

9. **¿Cómo se manejan los errores de una petición HTTP?**
   El servidor responde con códigos apropiados (400, 401, 403, 404, 409, 500) y el formato `{status, message}`. El cliente revisa `res.ok` en `SGA.api` y muestra el mensaje con `mostrarMensaje`. Los errores no controlados pasan al middleware final de `server.js`.

10. **¿Qué cambios realizaría para incorporar una nueva funcionalidad?**
    Ejemplo: "calificación por rúbricas". Se añade una tabla en `database/`, un controlador en `backend/controllers/`, una ruta en `backend/routes/`, y la vista correspondiente en `frontend/`. El resto del sistema no cambia.
