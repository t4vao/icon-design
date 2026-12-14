import test from 'node:test'
import assert from 'node:assert/strict'
import { ESTILOS, ESTILO_PADRAO, contorno, linha, normalizarEstilo, ponto, retangulo } from '../src/geometria.js'

test('os três estilos existem e têm raios próprios', () => {
  assert.deepEqual(Object.keys(ESTILOS), ['sharp', 'rounded', 'pill'])
  assert.equal(ESTILOS.sharp.r, 0)
  assert.equal(ESTILOS.rounded.r, 3)
  assert.equal(ESTILOS.pill.r, 4.5)
  assert.equal(ESTILO_PADRAO, 'rounded')
})

test('aceita os nomes em português como apelidos', () => {
  assert.equal(normalizarEstilo('reto'), 'sharp')
  assert.equal(normalizarEstilo('arredondado'), 'rounded')
  assert.equal(normalizarEstilo('pilula'), 'pill')
  assert.equal(normalizarEstilo('sharp'), 'sharp')
  assert.equal(normalizarEstilo(), 'rounded')
})

test('arredonda cantos sem passar do meio do lado', () => {
  const d = contorno([[0, 0], [4, 0], [4, 4], [0, 4]], 10)
  assert.match(d, /A2 2/)
  assert.equal(contorno([[0, 0], [4, 0], [4, 4]], 0, false), '<path d="M0 0L4 0L4 4"/>')
})

test('linha aberta cresce meio traço no estilo sharp e não cresce nos outros', () => {
  const sharp = linha([[12, 4], [12, 20]], ESTILOS.sharp)
  assert.match(sharp, /d="M12 3\.25L12 20\.75"/)
  const rounded = linha([[12, 4], [12, 20]], ESTILOS.rounded)
  assert.match(rounded, /d="M12 4L12 20"/)
})

test('retângulo e ponto usam comandos absolutos', () => {
  const r = retangulo(3, 3, 18, 18, 3)
  const d = r.match(/d="([^"]+)"/)[1]
  assert.match(d, /^M6 3L18 3A/)
  assert.doesNotMatch(d, /[mlhvcsqtaz]/)
  assert.equal(ponto(8, 15), '<circle cx="8" cy="15" r="0.4"/>')
})
