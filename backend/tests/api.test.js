// Pruebas de integración de la API. Usan la base de datos configurada en .env y MODIFICAN datos de prueba:
// ejecútalas en una base de pruebas, o corre reset.sql + schema.sql + seed.sql después.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';

process.env.NODE_ENV = 'test';
const { app } = await import('../src/app.js');
const { pool } = await import('../src/db.js');
const api = request(app);
const B = '/api/v1';

const login = async (correo, password) => (await api.post(`${B}/auth/login`).send({ correo, password })).body.token;
const con = (t) => ({ Authorization: `Bearer ${t}` });
let empleado, gestor;

test.after(() => pool.end());

test('health: la API y la base de datos responden', async () => {
  const r = await api.get(`${B}/health`);
  assert.equal(r.status, 200);
  assert.equal(r.body.base_de_datos, 'conectada');
});

test('login: credenciales incorrectas devuelven un mensaje claro', async () => {
  const r = await api.post(`${B}/auth/login`).send({ correo: 'demo@tecnounidos.pe', password: 'incorrecta1' });
  assert.equal(r.status, 401);
  assert.equal(r.body.codigo, 'CREDENCIALES_INVALIDAS');
  assert.match(r.body.mensaje, /Revisa tu correo y contraseña/);
});

test('login: cuentas de prueba y rutas protegidas', async () => {
  empleado = await login('demo@tecnounidos.pe', 'Demo1234');
  gestor = await login('tecnico@tecnounidos.pe', 'Tech1234');
  assert.ok(empleado && gestor);
  assert.equal((await api.get(`${B}/auth/me`)).status, 401);
  const me = await api.get(`${B}/auth/me`).set(con(empleado));
  assert.equal(me.body.usuario.rol, 'solicitante');
  assert.equal(me.body.usuario.password_hash, undefined);
});

test('mensajes en quechua según Accept-Language', async () => {
  const r = await api.post(`${B}/auth/login`).set('Accept-Language', 'qu').send({ correo: 'demo@tecnounidos.pe', password: 'incorrecta1' });
  assert.match(r.body.mensaje, /Mana yaykuyta/);
});

test('búsqueda semántica: lenguaje cotidiano encuentra el display LCD', async () => {
  const r = await api.get(`${B}/busqueda`).query({ q: 'pantalla de repuesto para laptop de oficina' }).set(con(empleado));
  assert.equal(r.body.items[0].sku, 'TU-001');
  assert.ok(r.body.items[0].similitud > 0.05);
});

test('perfil de accesibilidad por empleado', async () => {
  const put = await api.put(`${B}/usuarios/me/accesibilidad`).set(con(empleado)).send({ alto_contraste: true, idioma: 'qu' });
  assert.equal(put.body.alto_contraste, true);
  const get = await api.get(`${B}/usuarios/me/accesibilidad`).set(con(empleado));
  assert.equal(get.body.idioma, 'qu');
});

test('los productos no se eliminan y el solicitante no gestiona inventario', async () => {
  const d = await api.delete(`${B}/productos/TU-001`).set(con(gestor));
  assert.equal(d.status, 405);
  assert.equal(d.body.codigo, 'NO_SE_ELIMINA');
  assert.equal((await api.post(`${B}/solicitudes/4501/procesar`).set(con(empleado))).status, 403);
});

test('procesar pedido sin stock: error con acción, reposición y reintento', async () => {
  const falla = await api.post(`${B}/solicitudes/4503/procesar`).set(con(gestor));
  assert.equal(falla.status, 422);
  assert.equal(falla.body.codigo, 'STOCK_INSUFICIENTE');
  assert.deepEqual(falla.body.accion, { tipo: 'reponer_stock', sku: 'TU-005' });
  assert.match(falla.body.mensaje, /Batería/);
  assert.equal((await api.post(`${B}/productos/TU-005/ingreso`).set(con(gestor)).send({ cantidad: 10, motivo: 'Prueba' })).status, 201);
  const ok = await api.post(`${B}/solicitudes/4503/procesar`).set(con(gestor));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.estado, 'en_proceso');
  assert.equal((await api.post(`${B}/solicitudes/4503/procesar`).set(con(gestor))).body.codigo, 'YA_PROCESADA');
});

test('crear solicitud es idempotente: la misma clave no duplica', async () => {
  const clave = randomUUID();
  const cuerpo = { items: [{ sku: 'TU-002', cantidad: 2 }], urgencia: 'alta' };
  const a = await api.post(`${B}/solicitudes`).set(con(empleado)).set('Idempotency-Key', clave).send(cuerpo);
  const b = await api.post(`${B}/solicitudes`).set(con(empleado)).set('Idempotency-Key', clave).send(cuerpo);
  assert.equal(a.status, 201);
  assert.equal(b.status, 200);
  assert.equal(a.body.id, b.body.id);
  assert.equal(a.body.total, 178);
});

test('alta de producto deja rastro de stock y no repite SKU', async () => {
  const nuevo = { nombre: 'Memoria RAM 8GB DDR4', descripcion: 'Memoria RAM de 8GB para laptop', categoria: 'almacenamiento', stock: 12, stock_minimo: 4, precio: 99, ubicacion: 'b-02-03' };
  const r = await api.post(`${B}/productos`).set(con(gestor)).send(nuevo);
  assert.equal(r.status, 201);
  assert.match(r.body.sku, /^TU-0\d\d$/);
  const mov = await api.get(`${B}/productos/${r.body.sku}/movimientos`).set(con(gestor));
  assert.equal(mov.body[0].cantidad, 12);
  assert.equal((await api.post(`${B}/productos`).set(con(gestor)).send({ ...nuevo, precio: -1 })).status, 400);
});
