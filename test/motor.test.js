import test from 'node:test'
import assert from 'node:assert/strict'
import { criarMotor, validar } from '../src/index.js'
import { GLIFOS } from '../sets/demo.js'

const motor = criarMotor({ glifos: GLIFOS })

test('o conjunto de demonstração passa em todas as regras', () => {
  assert.deepEqual(validar(motor), [])
})

test('desenhar devolve camadas normalizadas e falha alto em nome desconhecido', () => {
  const { estilo, camadas } = motor.desenhar('copy', 'rounded')
  assert.equal(estilo.nome, 'rounded')
  assert.equal(camadas.length, 2)
  assert.equal(camadas[1].opaco, true)
  assert.throws(() => motor.desenhar('nao-existe'), /desconhecido/)
})

test('os apelidos de estilo funcionam no motor', () => {
  const a = motor.svgTexto('file', { estilo: 'reto' })
  const b = motor.svgTexto('file', { estilo: 'sharp' })
  assert.equal(a, b)
})

test('o SVG exportado usa currentColor, viewBox 24 e nenhuma cor fixa', () => {
  for (const nome of motor.nomes) {
    for (const estilo of Object.keys(motor.estilos)) {
      const svg = motor.svgTexto(nome, { estilo })
      assert.match(svg, /viewBox="0 0 24 24"/)
      assert.match(svg, /stroke="currentColor"/)
      assert.doesNotMatch(svg, /#[0-9a-f]{3,6}/i)
    }
  }
})

test('sharp usa ponta chata e junção em quina; rounded/pill usam pontas redondas', () => {
  assert.match(motor.svgTexto('file', { estilo: 'sharp' }), /stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4"/)
  assert.match(motor.svgTexto('file', { estilo: 'rounded' }), /stroke-linecap="round" stroke-linejoin="round"/)
  assert.match(motor.svgTexto('file', { estilo: 'pill' }), /stroke-linecap="round" stroke-linejoin="round"/)
})

test('sharp, rounded e pill mudam o desenho do conjunto', () => {
  const a = motor.desenhar('file', 'sharp').camadas.map((c) => c.m.join('')).join('')
  const b = motor.desenhar('file', 'rounded').camadas.map((c) => c.m.join('')).join('')
  const c = motor.desenhar('file', 'pill').camadas.map((c) => c.m.join('')).join('')
  assert.notEqual(a, b)
  assert.notEqual(b, c)
})

test('o traço pode ser ajustado por chamada sem quebrar o viewBox', () => {
  const svg = motor.svgTexto('copy', { estilo: 'rounded', traco: 2, tamanho: 16 })
  assert.match(svg, /width="16" height="16"/)
  assert.match(svg, /stroke-width="2"/)
  assert.match(svg, /stroke-width="6"/)
})
