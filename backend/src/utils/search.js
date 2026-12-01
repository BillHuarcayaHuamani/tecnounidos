/** Búsqueda semántica: TF-IDF + similitud coseno (misma lógica del script Python del APF1) con sinónimos de la base de datos. */
const norm = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2);

export function rankear(consulta, productos, sinonimos = []) {
  const syn = Object.fromEntries(sinonimos.map((s) => [s.termino, s.equivalentes]));
  const docs = productos.map((p) => norm(`${p.nombre} ${p.categoria} ${p.descripcion}`));
  const vocab = [...new Set(docs.flat())];
  const idf = (w) => Math.log((1 + docs.length) / (1 + docs.filter((d) => d.includes(w)).length)) + 1;
  const vec = (ws) => vocab.map((w) => ws.filter((x) => x === w).length * idf(w));
  const coseno = (a, b) => {
    let d = 0, x = 0, y = 0;
    a.forEach((v, i) => { d += v * b[i]; x += v * v; y += b[i] * b[i]; });
    return x && y ? d / Math.sqrt(x * y) : 0;
  };
  let palabras = norm(consulta);
  palabras = palabras.concat(...palabras.map((w) => norm(syn[w] || '')));
  const q = vec(palabras);
  return productos
    .map((p, i) => ({ ...p, similitud: Number(coseno(q, vec(docs[i])).toFixed(4)) }))
    .filter((p) => p.similitud > 0.05)
    .sort((a, b) => b.similitud - a.similitud);
}
