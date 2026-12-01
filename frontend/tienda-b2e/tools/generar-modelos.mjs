// Genera los modelos 3D (.glb) de los repuestos con formas sencillas y medidas reales (en metros).
// Uso:  npm i @gltf-transform/core   y luego   node generar-modelos.mjs <carpeta-de-salida>
// Para usar modelos reales, reemplaza los .glb de assets/models/ conservando el mismo nombre.
import { Document, NodeIO } from '@gltf-transform/core';
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || './models';
const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)).concat(1);

// ---------- geometría básica ----------
function box(w, h, d) {
  const x = w / 2, y = h / 2, z = d / 2;
  const caras = [
    [[0, 0, 1], [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]], [[0, 0, -1], [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]]],
    [[1, 0, 0], [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]]], [[-1, 0, 0], [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]]],
    [[0, 1, 0], [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]]], [[0, -1, 0], [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]],
  ];
  const g = { pos: [], nor: [], idx: [] };
  caras.forEach(([n, vs], i) => { vs.forEach((v) => { g.pos.push(...v); g.nor.push(...n); }); const o = i * 4; g.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  return g;
}
function cil(r, h, seg = 24) {
  const g = { pos: [], nor: [], idx: [] }, hy = h / 2;
  for (let i = 0; i <= seg; i++) { const a = (i / seg) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); g.pos.push(r * c, -hy, r * s, r * c, hy, r * s); g.nor.push(c, 0, s, c, 0, s); }
  for (let i = 0; i < seg; i++) { const o = i * 2; g.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  for (const [yy, ny] of [[hy, 1], [-hy, -1]]) {
    const c0 = g.pos.length / 3; g.pos.push(0, yy, 0); g.nor.push(0, ny, 0);
    for (let i = 0; i <= seg; i++) { const a = (i / seg) * 2 * Math.PI; g.pos.push(r * Math.cos(a), yy, r * Math.sin(a)); g.nor.push(0, ny, 0); }
    for (let i = 0; i < seg; i++) g.idx.push(c0, c0 + 1 + i, c0 + 2 + i);
  }
  return g;
}
function toro(R, r, seg = 40, tub = 12) {
  const g = { pos: [], nor: [], idx: [] };
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= tub; j++) {
    const u = (i / seg) * 2 * Math.PI, v = (j / tub) * 2 * Math.PI;
    g.pos.push((R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u));
    g.nor.push(Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u));
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < tub; j++) { const a = i * (tub + 1) + j, b = a + tub + 1; g.idx.push(a, b, a + 1, b, b + 1, a + 1); }
  return g;
}
function esfera(sx, sy, sz, la = 16, lo = 24) {
  const g = { pos: [], nor: [], idx: [] };
  for (let i = 0; i <= la; i++) for (let j = 0; j <= lo; j++) {
    const th = (i / la) * Math.PI, ph = (j / lo) * 2 * Math.PI, x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph);
    g.pos.push(x * sx, y * sy, z * sz);
    const n = [x / sx, y / sy, z / sz], l = Math.hypot(...n); g.nor.push(n[0] / l, n[1] / l, n[2] / l);
  }
  for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) { const a = i * (lo + 1) + j, b = a + lo + 1; g.idx.push(a, b, a + 1, b, b + 1, a + 1); }
  return g;
}
// Corrige el sentido de los triángulos para que miren hacia afuera
function orientar(g) {
  for (let t = 0; t < g.idx.length; t += 3) {
    const [a, b, c] = [g.idx[t], g.idx[t + 1], g.idx[t + 2]], P = (i) => g.pos.slice(i * 3, i * 3 + 3), N = (i) => g.nor.slice(i * 3, i * 3 + 3);
    const [pa, pb, pc] = [P(a), P(b), P(c)], u = pb.map((v, k) => v - pa[k]), w = pc.map((v, k) => v - pa[k]);
    const f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const n = N(a).map((v, k) => v + N(b)[k] + N(c)[k]);
    if (f[0] * n[0] + f[1] * n[1] + f[2] * n[2] < 0) { g.idx[t + 1] = c; g.idx[t + 2] = b; }
  }
  return g;
}

// ---------- ensamblado ----------
async function modelo(nombre, partes) {
  const doc = new Document(), buf = doc.createBuffer(), escena = doc.createScene(nombre), mats = new Map();
  for (const p of partes) {
    const g = orientar(p.g);
    if (!mats.has(p.c + p.m)) mats.set(p.c + p.m, doc.createMaterial(p.c).setBaseColorFactor(hex(p.c)).setRoughnessFactor(p.r ?? 0.55).setMetallicFactor(p.m ?? 0.1));
    const acc = (tipo, arr, T) => doc.createAccessor().setType(tipo).setArray(new T(arr)).setBuffer(buf);
    const prim = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', g.pos, Float32Array)).setAttribute('NORMAL', acc('VEC3', g.nor, Float32Array))
      .setIndices(acc('SCALAR', g.idx, Uint16Array)).setMaterial(mats.get(p.c + p.m));
    const nodo = doc.createNode().setMesh(doc.createMesh().addPrimitive(prim)).setTranslation(p.p || [0, 0, 0]);
    if (p.q) nodo.setRotation(p.q);
    escena.addChild(nodo);
  }
  const bin = await new NodeIO().writeBinary(doc);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, nombre + '.glb'), bin);
  console.log(nombre + '.glb', (bin.length / 1024).toFixed(1) + ' KB');
}
const Z90 = [0, 0, Math.SQRT1_2, Math.SQRT1_2]; // gira el eje Y hacia -X

await modelo('display-lcd', [
  { g: box(0.10, 0.008, 0.07), c: '#4a5568', p: [0, 0.004, 0] }, { g: box(0.03, 0.03, 0.012), c: '#4a5568', p: [0, 0.023, 0] },
  { g: box(0.36, 0.23, 0.006), c: '#1a202c', p: [0, 0.153, 0.004] }, { g: box(0.345, 0.215, 0.001), c: '#2b6cb0', m: 0, r: 0.2, p: [0, 0.153, 0.0075] },
]);
await modelo('cargador', [
  { g: box(0.10, 0.03, 0.05), c: '#1a202c', p: [0, 0.015, 0] }, { g: box(0.06, 0.001, 0.03), c: '#cbd5e0', p: [0, 0.0305, 0] },
  { g: box(0.014, 0.002, 0.006), c: '#d69e2e', m: 0.8, p: [0.057, 0.015, 0.012] }, { g: box(0.014, 0.002, 0.006), c: '#d69e2e', m: 0.8, p: [0.057, 0.015, -0.012] },
  { g: cil(0.003, 0.12), c: '#1a202c', p: [-0.11, 0.015, 0], q: Z90 },
]);
await modelo('ssd', [
  { g: box(0.10, 0.007, 0.07), c: '#2d3748', m: 0.7, r: 0.35, p: [0, 0.0035, 0] }, { g: box(0.08, 0.0005, 0.05), c: '#0057b8', p: [-0.005, 0.00725, 0] },
  { g: box(0.02, 0.004, 0.012), c: '#d69e2e', m: 0.9, p: [0.059, 0.0035, 0] },
]);
await modelo('cable-red', [
  ...[0.007, 0.021, 0.035].map((y) => ({ g: toro(0.07, 0.007), c: '#0057b8', p: [0, y, 0] })),
  { g: box(0.012, 0.011, 0.009), c: '#cbd5e0', p: [0.085, 0.0055, 0.03] }, { g: box(0.012, 0.011, 0.009), c: '#cbd5e0', p: [-0.085, 0.0055, 0.03] },
]);
await modelo('bateria', [
  { g: box(0.20, 0.018, 0.10), c: '#1a202c', p: [0, 0.009, 0] }, { g: box(0.16, 0.0005, 0.06), c: '#e2e8f0', p: [0, 0.01825, 0] },
  { g: box(0.02, 0.012, 0.03), c: '#d69e2e', m: 0.8, p: [0.11, 0.009, 0] },
]);
const teclas = [];
for (let f = 0; f < 4; f++) for (let c = 0; c < 12; c++) teclas.push({ g: box(0.03, 0.006, 0.026), c: '#e2e8f0', p: [-0.198 + c * 0.036, 0.019, -0.045 + f * 0.03] });
await modelo('teclado', [{ g: box(0.44, 0.016, 0.14), c: '#2d3748', p: [0, 0.008, 0] }, ...teclas]);
await modelo('mouse', [
  { g: esfera(0.055, 0.02, 0.033), c: '#2d3748', p: [0, 0.02, 0] }, { g: esfera(0.006, 0.006, 0.006, 8, 12), c: '#ffc72c', p: [0, 0.038, -0.012] },
]);
await modelo('router', [
  { g: box(0.20, 0.03, 0.14), c: '#e2e8f0', p: [0, 0.015, 0] },
  ...[[-0.09, -0.05], [0.09, -0.05], [-0.09, 0.05], [0.09, 0.05]].map(([x, z]) => ({ g: cil(0.004, 0.14, 12), c: '#1a202c', p: [x, 0.1, z] })),
  ...[-0.03, 0, 0.03].map((x) => ({ g: esfera(0.004, 0.004, 0.004, 6, 8), c: '#0057b8', p: [x, 0.03, 0.068] })),
]);
await modelo('ram', [
  { g: box(0.067, 0.0012, 0.03), c: '#276749', p: [0, 0.0006, 0] }, { g: box(0.06, 0.0003, 0.004), c: '#d69e2e', m: 0.9, p: [0, 0.00135, 0.0125] },
  ...[-0.02, -0.007, 0.006, 0.019].map((x) => ({ g: box(0.011, 0.0016, 0.008), c: '#1a202c', p: [x, 0.0014, -0.002] })),
]);
