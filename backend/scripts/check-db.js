// Comprueba la conexión con la base de datos:  npm run db:check
import { pool, query } from '../src/db.js';

try {
  const { rows } = await query(`SELECT
    (SELECT count(*) FROM productos)   AS productos,
    (SELECT count(*) FROM usuarios)    AS usuarios,
    (SELECT count(*) FROM solicitudes) AS solicitudes,
    version()                          AS version`);
  console.log('✔ Conexión correcta');
  console.log(rows[0]);
} catch (e) {
  console.error('✖ No se pudo conectar o faltan tablas:', e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
