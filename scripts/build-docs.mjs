import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { criarMotor, gerarGaleria, gerarPicker } from '../src/index.js'
import { GLIFOS } from '../sets/demo.js'

const raiz = fileURLToPath(new URL('..', import.meta.url))

function gravar(relativo, html) {
  const destino = resolve(raiz, relativo)
  mkdirSync(dirname(destino), { recursive: true })
  writeFileSync(destino, html)
  console.log(`escrito ${destino}`)
}

const motor = criarMotor({ glifos: GLIFOS })
gravar('docs/index.html', gerarGaleria(motor, { titulo: 'icon-design' }))

const { default: rascunhos } = await import('../examples/rascunhos-fatura.mjs')
gravar('docs/picker.html', gerarPicker(motor, {
  rascunhos,
  titulo: 'icon-design · invoice',
  pergunta: 'Which metaphor should the invoice icon draw?',
}))
