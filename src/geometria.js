// Core geometry for icon-design.
//
// Every glyph is drawn by functions that receive the corner style, so one
// drawing becomes sharp, rounded or pill without being redrawn.
// Only absolute path commands (M L C Q A Z) are used: the validator checks
// every coordinate against the 24-unit live area, which needs absolute points.

export const TRACO = 1.5

// Gap between layers, in strokes. The knockout mask is 3 strokes wide, which
// leaves 1.5 units clear on each side of the top stroke (3 units between axes,
// the same rule as separate parts).
export const CORTE = 3

// Large radius applies to shapes 8 units or wider; small radius to the rest.
// "ponta" extends open lines in the sharp style, which has flat caps, so the
// stroke ends where a round cap would end.
export const ESTILOS = {
  sharp: { nome: 'sharp', r: 0, rp: 0, ponta: TRACO / 2, cap: 'butt', join: 'miter', miterlimit: 4 },
  rounded: { nome: 'rounded', r: 3, rp: 1.5, ponta: 0, cap: 'round', join: 'round', miterlimit: 4 },
  pill: { nome: 'pill', r: 4.5, rp: 2.25, ponta: 0, cap: 'round', join: 'round', miterlimit: 4 },
}

export const ESTILO_PADRAO = 'rounded'
export const ORDEM_ESTILOS = ['sharp', 'rounded', 'pill']

const ALIASES = {
  reto: 'sharp',
  arredondado: 'rounded',
  pilula: 'pill',
}

export function normalizarEstilo(estilo) {
  if (!estilo) return ESTILO_PADRAO
  const chave = ALIASES[estilo] ?? estilo
  return ESTILOS[chave] ? chave : ESTILO_PADRAO
}

export function n(valor) {
  const arred = Math.round(valor * 100) / 100
  return Object.is(arred, -0) ? '0' : String(arred)
}

function sub(a, b) { return [a[0] - b[0], a[1] - b[1]] }
function soma(a, b) { return [a[0] + b[0], a[1] + b[1]] }
function escala(a, k) { return [a[0] * k, a[1] * k] }
function tamanho(a) { return Math.hypot(a[0], a[1]) }
function unit(a) { const t = tamanho(a); return [a[0] / t, a[1] / t] }

// Outline from vertices. raios can be one number (all corners) or an array,
// one per vertex; 0 leaves the corner sharp. The radius shrinks when a side is
// too short for it, so arcs never pass the middle of a side.
export function contorno(pontos, raios = 0, fechado = true) {
  const qtd = pontos.length
  const raioDe = (i) => (Array.isArray(raios) ? raios[i] ?? 0 : raios)
  const cantos = pontos.map((v, i) => {
    const r = raioDe(i)
    const extremo = !fechado && (i === 0 || i === qtd - 1)
    if (!r || extremo) return { a: v, b: v }
    const p = pontos[(i - 1 + qtd) % qtd]
    const prox = pontos[(i + 1) % qtd]
    const u = unit(sub(v, p))
    const w = unit(sub(prox, v))
    const cos = Math.max(-1, Math.min(1, -(u[0] * w[0] + u[1] * w[1])))
    const ang = Math.acos(cos)
    if (ang < 0.01 || Math.PI - ang < 0.01) return { a: v, b: v }
    let t = r / Math.tan(ang / 2)
    const limite = Math.min(tamanho(sub(v, p)), tamanho(sub(prox, v))) / 2
    let raio = r
    if (t > limite) { raio = (r * limite) / t; t = limite }
    const giro = u[0] * w[1] - u[1] * w[0]
    return { a: sub(v, escala(u, t)), b: soma(v, escala(w, t)), r: raio, sweep: giro > 0 ? 1 : 0 }
  })
  let d = `M${n(cantos[0].b[0])} ${n(cantos[0].b[1])}`
  const ordem = fechado ? [...cantos.slice(1), cantos[0]] : cantos.slice(1)
  for (const [i, c] of ordem.entries()) {
    const volta = fechado && i === ordem.length - 1
    if (volta && !c.r) break
    d += `L${n(c.a[0])} ${n(c.a[1])}`
    if (c.r) d += `A${n(c.r)} ${n(c.r)} 0 0 ${c.sweep} ${n(c.b[0])} ${n(c.b[1])}`
  }
  if (fechado) d += 'Z'
  return `<path d="${d}"/>`
}

// Open line (arrows, marks, loose strokes). In the sharp style the ends grow
// by half a stroke to make up for the flat cap.
export function linha(pontos, estilo, raio = 0) {
  const e = typeof estilo === 'string' ? ESTILOS[normalizarEstilo(estilo)] : estilo ?? ESTILOS[ESTILO_PADRAO]
  const pts = pontos.map((p) => [...p])
  if (e.ponta && pts.length > 1) {
    const ini = unit(sub(pts[0], pts[1]))
    pts[0] = soma(pts[0], escala(ini, e.ponta))
    const ult = pts.length - 1
    const fim = unit(sub(pts[ult], pts[ult - 1]))
    pts[ult] = soma(pts[ult], escala(fim, e.ponta))
  }
  return contorno(pts, raio, false)
}

export function retangulo(x, y, w, h, r) {
  return contorno([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r)
}

export function circulo(cx, cy, r) {
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/>`
}

// Dot: a tiny stroked circle. Works in all three styles (a flat cap would
// make a zero-length line vanish).
export function ponto(cx, cy) {
  return circulo(cx, cy, 0.4)
}

export function caminho(d) {
  return `<path d="${d}"/>`
}
