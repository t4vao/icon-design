import test from 'node:test'
import assert from 'node:assert/strict'
import { criarMotor, gerarGaleria, gerarPicker } from '../src/index.js'
import { GLIFOS } from '../sets/demo.js'

const motor = criarMotor({ glifos: GLIFOS })
const drafts = {
  a: { rotulo: 'A', uso: 'Primeira', forma: 'livre', camadas: (e) => [[GLIFOS.file.camadas(e)[0][0]]] },
  b: { rotulo: 'B', uso: 'Segunda', forma: 'livre', camadas: (e) => [[GLIFOS.folder.camadas(e)[0][0]]] },
}

test('a galeria inclui os três estilos, tamanhos, grade e busca', () => {
  const html = gerarGaleria(motor, { titulo: 'Meu conjunto' })
  assert.match(html, /Meu conjunto/)
  assert.match(html, /data-valor="sharp"/)
  assert.match(html, /data-valor="rounded"/)
  assert.match(html, /data-valor="pill"/)
  assert.match(html, /data-valor="16px"/)
  assert.match(html, /Com Grade|com-grade/)
  assert.match(html, /type="search"/)
  assert.match(html, /SVG copiado|Copiar SVG/)
})

test('o picker tem o fluxo de escolha, três estilos e a barra de passos', () => {
  const html = gerarPicker(motor, { rascunhos: drafts, pergunta: 'Qual metáfora?' })
  assert.equal((html.match(/class="variante"/g) ?? []).length, 2)
  assert.match(html, /Ask for a new icon/)
  assert.match(html, /Pick your favourite/)
  assert.match(html, /Use it, ask for more/)
  assert.match(html, /Rounded/)
  assert.match(html, /Pill/)
  assert.match(html, /Sharp/)
  assert.match(html, /Qual metáfora\?/)
  assert.match(html, /Copy SVG/)
  assert.match(html, /class="grade"/)
})

test('o picker falha sem variantes', () => {
  assert.throws(() => gerarPicker(motor, { rascunhos: {} }), /ao menos uma variante/)
})
