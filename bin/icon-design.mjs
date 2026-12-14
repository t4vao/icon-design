#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { criarMotor, gerarGaleria, gerarPicker, validar } from '../src/index.js'

const args = process.argv.slice(2)
const comando = args[0]
const pos = []
const flags = {}
for (let i = 1; i < args.length; i++) {
  const a = args[i]
  if (a.startsWith('--')) {
    const chave = a.slice(2)
    if (args[i + 1] && !args[i + 1].startsWith('--')) flags[chave] = args[++i]
    else flags[chave] = true
  } else pos.push(a)
}

function ajuda() {
  console.log(`icon-design — icons with one grid, one stroke and three corner styles

Uso:
  icon-design gallery --set <glifos.js> [--out <arquivo>] [--title <título>]
  icon-design picker <rascunhos.mjs> [--base <glifos.js>] [--out <arquivo>]
  icon-design validate --set <glifos.js>
  icon-design install-skill [--dir <pasta>] [--force]

Comandos:
  gallery         gera a galeria completa do conjunto (todos os estilos e tamanhos)
  picker          gera o seletor de variantes: escolha a favorita e veja sharp/rounded/pill
  validate        confere área viva, comandos absolutos, cores e os três estilos
  install-skill   copia a skill icon-design para .claude/skills/icon-design (ou --dir)

Padrões:
  gallery --out  .icon-design/galeria.html
  picker  --out  .icon-design/picker.html
  install-skill --dir .claude/skills/icon-design`)
}

async function carregarConjunto(arquivo, { rascunhos = false } = {}) {
  if (!arquivo) throw new Error('informe um arquivo')
  const mod = await import(`${pathToFileURL(resolve(arquivo)).href}?t=${Date.now()}`)
  const dados = mod.default ?? (rascunhos ? mod.RASCUNHOS : (mod.GLIFOS ?? mod.glifos))
  if (!dados || typeof dados !== 'object') throw new Error(`${arquivo} precisa exportar um objeto de glifos`)
  return dados
}

function gravar(destino, html) {
  mkdirSync(dirname(resolve(destino)), { recursive: true })
  writeFileSync(destino, html)
}

try {
  if (!comando || comando === 'help' || flags.help) {
    ajuda()
    process.exit(0)
  }

  if (comando === 'gallery') {
    const glifos = await carregarConjunto(flags.set ?? pos[0])
    const motor = criarMotor({ glifos })
    const erros = validar(motor)
    if (erros.length) {
      console.warn(`aviso: ${erros.length} problema(s) no conjunto`)
      for (const erro of erros.slice(0, 6)) console.warn(`  - ${erro}`)
    }
    const destino = flags.out ?? '.icon-design/galeria.html'
    const titulo = typeof flags.title === 'string' ? flags.title : 'icon-design'
    gravar(destino, gerarGaleria(motor, { titulo }))
    console.log(`galeria com ${motor.nomes.length} ícones em ${resolve(destino)}`)
    process.exit(0)
  }

  if (comando === 'picker') {
    const arquivo = flags.drafts ?? pos[0]
    const rascunhos = await carregarConjunto(arquivo, { rascunhos: true })
    const glifosBase = flags.base ? await carregarConjunto(flags.base) : {}
    const base = criarMotor({ glifos: glifosBase })
    const destino = flags.out ?? '.icon-design/picker.html'
    const titulo = typeof flags.title === 'string' ? flags.title : 'icon-design'
    const pergunta = typeof flags.question === 'string' ? flags.question : ''
    gravar(destino, gerarPicker(base, { rascunhos, titulo, pergunta }))
    const total = Object.keys(rascunhos).length
    console.log(`picker com ${total} variante(s) em ${resolve(destino)}`)
    process.exit(0)
  }

  if (comando === 'validate') {
    const glifos = await carregarConjunto(flags.set ?? pos[0])
    const motor = criarMotor({ glifos })
    const erros = validar(motor)
    if (erros.length) {
      console.error(`${erros.length} problema(s) encontrado(s):`)
      for (const erro of erros) console.error(`  - ${erro}`)
      process.exit(1)
    }
    console.log(`ok: ${motor.nomes.length} ícone(s) válido(s) nos estilos ${Object.keys(motor.estilos).join(', ')}`)
    process.exit(0)
  }

  if (comando === 'install-skill') {
    const raiz = fileURLToPath(new URL('..', import.meta.url))
    const origem = resolve(raiz, 'skills', 'icon-design')
    const destino = resolve(flags.dir ?? '.claude/skills/icon-design')
    if (existsSync(destino)) {
      if (!flags.force) {
        console.error(`já existe: ${destino} (use --force para substituir)`)
        process.exit(1)
      }
      rmSync(destino, { recursive: true, force: true })
    }
    mkdirSync(dirname(destino), { recursive: true })
    cpSync(origem, destino, { recursive: true })
    console.log(`skill instalada em ${destino}`)
    process.exit(0)
  }

  console.error(`comando desconhecido: ${comando}`)
  ajuda()
  process.exit(1)
} catch (erro) {
  console.error(`erro: ${erro.message}`)
  process.exit(1)
}
