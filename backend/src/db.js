import pg from 'pg';
import { config } from './config.js';

pg.types.setTypeParser(1700, parseFloat); // numeric -> número (precios)
pg.types.setTypeParser(20, Number);       // bigint -> número

const usaSsl = config.dbSsl === 'true' || (config.dbSsl === 'auto' && /supabase|neon|render/i.test(config.databaseUrl));

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: usaSsl ? { rejectUnauthorized: false } : false,
  max: 10,
});

export const query = (texto, params) => pool.query(texto, params);

/** Ejecuta varias consultas en una transacción; si algo falla, todo se revierte. */
export async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}
