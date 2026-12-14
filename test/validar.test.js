import test from 'node:test'
import assert from 'node:assert/strict'
import { caminho, coordenadas, criarMotor, validar } from '../src/index.js'

function glyph(camadas) {
  return { rotulo: 'Teste', uso: 'Teste', forma: 'livre', camadas }
}

test('coordenadas lê arcos completos e rejeita letras minúsculas', () => {
  assert.deepEqual(coordenadas('M4 4A3 3 0 0 1 10 10'), [[4, 4], [10, 10]])
  assert.throws(() => coordenadas('m4 4'), /comando não permitido/)
  assert.throws(() => coordenadas('M4'), /coordenada inválida/)
})

test('valida metadados, área viva, comandos absolutos e cores', () => {
  const erros = (nome, camadas) => validar(criarMotor({ glifos: { [nome]: glyph(camadas) } }))

  assert.match(erros('fora', () => [[caminho('M1 4L20 20')]]).join('\n'), /fora da área viva/)
  assert.match(erros('relativo', () => [[caminho('M4 4l16 16')]]).join('\n'), /comando relativo|comando não permitido/)
  assert.match(erros('preenchido', () => [[caminho('M4 4L20 20').replace('/>', ' fill="red"/>')]]).join('\n'), /markup inválido|atributo proibido/)
  assert.match(erros('igual', () => [[caminho('M4 4L20 20')]]).join('\n'), /não produzem desenhos diferentes/)
})

test('rejeita glifo sem rótulo, uso ou forma conhecida', () => {
  const motor = criarMotor({ glifos: { x: { camadas: () => [[caminho('M4 4L20 20')]] } } })
  const texto = validar(motor).join('\n')
  assert.match(texto, /falta rotulo/)
  assert.match(texto, /falta uso/)
  assert.match(texto, /forma desconhecida/)
})
