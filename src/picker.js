// Interactive picker for the icon-design flow:
//   stage 1: 6 variants side by side, click / hover to pick the favourite
//   stage 2: chosen icon in Rounded / Pill / Sharp, pick a style and copy the SVG
// The step bar mirrors: Ask for a new icon -> Pick your favourite -> Use it, ask for more.

import { esc, gradeSvg, rotuloEstilo } from './html.js'
import { criarMotor } from './motor.js'

const ABAS = ['rounded', 'pill', 'sharp']

export function gerarPicker(motorBase, {
  rascunhos = {},
  titulo = 'icon-design',
  pergunta = '',
} = {}) {
  const variantes = Object.entries(rascunhos).map(([nome, glifo]) => [
    nome,
    {
      rotulo: glifo.rotulo ?? nome,
      uso: glifo.uso ?? '',
      forma: glifo.forma ?? 'livre',
      camadas: glifo.camadas,
    },
  ])
  if (!variantes.length) throw new Error('icon-design: o picker precisa de ao menos uma variante')

  const glifos = { ...motorBase.glifos }
  for (const [nome, glifo] of variantes) glifos[nome] = glifo
  const motor = criarMotor({
    glifos,
    estilos: motorBase.estilos,
    estiloPadrao: motorBase.estiloPadrao,
    traco: motorBase.traco,
    corte: motorBase.corte,
  })

  const estilos = ABAS.filter((e) => motor.estilos[e])
  for (const e of Object.keys(motor.estilos)) if (!estilos.includes(e)) estilos.push(e)
  const estiloInicial = estilos.includes(motor.estiloPadrao) ? motor.estiloPadrao : estilos[0]

  const dados = {}
  for (const [nome, g] of variantes) {
    const svgs = {}
    for (const estilo of estilos) {
      svgs[estilo] = motor.svgTexto(nome, { estilo, id: `u-${nome}-${estilo}`, tamanho: 96 })
    }
    dados[nome] = { nome, rotulo: g.rotulo, uso: g.uso, svgs }
  }

  const botoesVariante = variantes.map(([nome, g]) => {
    const svg = motor.svgTexto(nome, { estilo: estiloInicial, id: `p-${nome}-${estiloInicial}`, tamanho: 96 })
    return `<button class="variante" type="button" data-nome="${esc(nome)}" title="${esc(g.uso || g.rotulo)}" aria-label="${esc(g.rotulo)}${g.uso ? ` — ${esc(g.uso)}` : ''}">
      <span class="palco"><span class="icone">${svg}</span>${gradeSvg()}</span>
      <span class="variante-rotulo">${esc(g.rotulo)}</span>
    </button>`
  }).join('\n')

  const abas = estilos.map((estilo) => (
    `<button type="button" role="tab" data-estilo="${estilo}" aria-selected="${String(estilo === estiloInicial)}">${rotuloEstilo(estilo)}</button>`
  )).join('')

  const json = JSON.stringify({ estilos, estiloInicial, dados }).replace(/</g, '\\u003c')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<style>
  :root { color-scheme: dark; --fundo: #0b0b0b; --palco: #141414; --borda: #202020; --borda-forte: #2e2e2e; --texto: #f1f1ef; --suave: #8a8a86; --fraco: #5f5f5c; --ativo: #1b1b1b; }
  * { box-sizing: border-box; }
  html, body { margin: 0; min-height: 100%; background: var(--fundo); color: var(--texto); }
  body { font-family: Geist, Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; }
  .app { max-width: 1180px; margin: 0 auto; padding: 28px 24px 0; display: flex; flex-direction: column; min-height: 100vh; }
  .topo { display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; font-size: 14px; color: var(--suave); padding: 0 6px 18px; }
  .topo code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; color: var(--texto); }
  .topo .sep { color: var(--fraco); }
  .palco-principal { flex: 1; display: grid; align-content: center; border: 1px solid var(--borda); background: var(--palco); border-radius: 2px; padding: 28px 24px 34px; min-height: 430px; }
  .palco-principal[hidden] { display: none; }
  .pergunta { margin: 0 0 22px; font-size: 15px; font-weight: 550; color: var(--texto); text-align: center; }
  .variantes { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 18px; }
  .variante { border: 1px solid transparent; background: transparent; color: inherit; font: inherit; padding: 10px 8px 8px; border-radius: 12px; cursor: pointer; display: grid; gap: 2px; justify-items: center; transition: background 120ms ease, border-color 120ms ease; }
  .variante:hover, .variante:focus-visible { background: var(--ativo); border-color: var(--borda-forte); outline: none; }
  .variante:focus-visible { box-shadow: 0 0 0 2px #5b7cff; }
  .palco { position: relative; display: grid; place-items: center; width: 132px; height: 132px; }
  .icone { width: 96px; height: 96px; display: grid; place-items: center; color: #ededeb; }
  .icone svg { width: 96px; height: 96px; display: block; }
  .grade { position: absolute; inset: 0; margin: auto; width: 96px; height: 96px; fill: none; stroke: #2a2a2a; stroke-width: 0.06; pointer-events: none; }
  .grade .linhas { stroke-width: 0.035; opacity: 0.65; }
  .grade .chave { stroke: #565656; stroke-width: 0.11; }
  .grade .viva { stroke: #3a3a3a; stroke-width: 0.06; }
  .grade .diagonal { stroke: #4a4a4a; stroke-width: 0.045; opacity: 0.55; }
  .variante-rotulo { font-size: 11px; color: var(--suave); letter-spacing: 0.01em; }
  .variante:hover .variante-rotulo, .variante:focus-visible .variante-rotulo { color: var(--texto); }
  .uso-topo { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 6px 10px; margin-bottom: 14px; font-size: 13px; color: var(--suave); }
  .uso-topo strong { color: var(--texto); font-weight: 550; }
  .estilos-linha { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
  .celula { border: 1px solid transparent; background: transparent; color: inherit; padding: 6px; border-radius: 12px; cursor: pointer; transition: background 120ms ease, border-color 120ms ease; }
  .celula:hover { background: var(--ativo); }
  .celula.ativa { background: #171717; border-color: var(--borda-forte); }
  .celula:focus-visible { outline: none; box-shadow: 0 0 0 2px #5b7cff; }
  .celula .icone { color: #fff; }
  .abas { display: flex; justify-content: center; gap: 4px; margin-top: 12px; }
  .abas button { border: 0; background: transparent; color: var(--suave); font: inherit; font-size: 13px; padding: 8px 14px; border-radius: 5px; cursor: pointer; }
  .abas button:hover { color: var(--texto); }
  .abas button[aria-selected="true"] { background: #242424; color: #fff; box-shadow: 0 1px 2px rgb(0 0 0 / 0.4); }
  .abas button:focus-visible { outline: 2px solid #5b7cff; outline-offset: 2px; }
  .acoes { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; margin-top: 20px; }
  .acoes button { font: inherit; font-size: 13px; padding: 8px 14px; border-radius: 7px; cursor: pointer; border: 1px solid var(--borda-forte); background: transparent; color: var(--texto); }
  .acoes button:hover { background: var(--ativo); }
  .acoes .primario { background: #ededeb; border-color: #ededeb; color: #111; font-weight: 550; }
  .acoes .primario:hover { background: #fff; }
  .acoes button:focus-visible { outline: 2px solid #5b7cff; outline-offset: 2px; }
  .status-copia { font-size: 12px; color: var(--suave); min-width: 72px; }
  .passos { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--borda); border-top: 0; background: #111; }
  .passo { font-size: 12px; color: var(--fraco); padding: 12px 18px; border-right: 1px solid var(--borda); }
  .passo:last-child { border-right: 0; }
  .passo.ativo { background: var(--ativo); color: var(--texto); }
  @media (max-width: 760px) {
    .app { padding: 16px 12px 0; }
    .palco { width: 104px; height: 104px; }
    .icone, .icone svg, .grade { width: 76px; height: 76px; }
    .variantes { gap: 4px; }
    .passo { padding: 10px 8px; font-size: 11px; }
  }
  @media (prefers-reduced-motion: reduce) { .variante, .celula { transition: none; } }
</style>
</head>
<body>
<div class="app">
  <div class="topo"><span>Using <code>icon-design</code></span><span class="sep">·</span><span id="status-topo">Designing ${variantes.length} icons for you</span></div>
  <section class="palco-principal" id="fase-escolha" aria-label="Pick your favourite">
    ${pergunta ? `<p class="pergunta">${esc(pergunta)}</p>` : ''}
    <div class="variantes" role="group" aria-label="Icon variants">
${botoesVariante}
    </div>
  </section>
  <section class="palco-principal" id="fase-uso" hidden aria-label="Use it, ask for more">
    <div class="uso-topo"><strong id="nome-escolhido"></strong><span id="uso-escolhido"></span></div>
    <div class="estilos-linha" id="estilos-linha"></div>
    <div class="abas" role="tablist" aria-label="Corner style">${abas}</div>
    <div class="acoes">
      <button class="primario" id="copiar" type="button">Copy SVG</button>
      <button class="secundario" id="voltar" type="button">Pick again</button>
      <span class="status-copia" id="status-copia" role="status" aria-live="polite"></span>
    </div>
  </section>
  <footer class="passos" aria-label="Flow progress">
    <div class="passo" data-passo="ask">Ask for a new icon</div>
    <div class="passo ativo" data-passo="pick" aria-current="step">Pick your favourite</div>
    <div class="passo" data-passo="use">Use it, ask for more</div>
  </footer>
</div>
<script type="application/json" id="dados">${json}</script>
<script>
  const dados = JSON.parse(document.getElementById('dados').textContent)
  const faseEscolha = document.getElementById('fase-escolha')
  const faseUso = document.getElementById('fase-uso')
  const linha = document.getElementById('estilos-linha')
  const abasEl = document.querySelector('.abas')
  const nomeEl = document.getElementById('nome-escolhido')
  const usoEl = document.getElementById('uso-escolhido')
  const statusTopo = document.getElementById('status-topo')
  const statusCopia = document.getElementById('status-copia')
  const passos = [...document.querySelectorAll('.passo')]
  let escolhido = null
  let estiloAtivo = dados.estiloInicial

  const grade = ${JSON.stringify(gradeSvg()).replace(/</g, '\\u003c')}
  const rotulos = { sharp: 'Sharp', rounded: 'Rounded', pill: 'Pill' }

  function marcarPasso(qual) {
    for (const p of passos) {
      const on = p.dataset.passo === qual
      p.classList.toggle('ativo', on)
      if (on) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current')
    }
  }

  function renderEstilos() {
    const item = dados.dados[escolhido]
    linha.innerHTML = dados.estilos.map((estilo) => (
      '<button type="button" class="celula' + (estilo === estiloAtivo ? ' ativa' : '') + '" data-estilo="' + estilo + '" aria-label="' + rotulos[estilo] + '" aria-pressed="' + (estilo === estiloAtivo) + '">' +
        '<span class="palco"><span class="icone">' + item.svgs[estilo] + '</span>' + grade + '</span>' +
      '</button>'
    )).join('')
    abasEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.estilo === estiloAtivo)))
  }

  function abrirEscolha() {
    escolhido = null
    faseUso.hidden = true
    faseEscolha.hidden = false
    statusTopo.textContent = 'Designing ' + Object.keys(dados.dados).length + ' icons for you'
    marcarPasso('pick')
  }

  function abrirUso(nome, estilo) {
    if (!dados.dados[nome]) return
    escolhido = nome
    if (estilo && dados.estilos.includes(estilo)) estiloAtivo = estilo
    const item = dados.dados[nome]
    nomeEl.textContent = item.rotulo
    usoEl.textContent = item.uso
    renderEstilos()
    faseEscolha.hidden = true
    faseUso.hidden = false
    statusTopo.textContent = 'Use it, ask for more'
    statusCopia.textContent = ''
    marcarPasso('use')
  }

  document.querySelectorAll('.variante').forEach((b) => b.addEventListener('click', () => abrirUso(b.dataset.nome)))
  linha.addEventListener('click', (ev) => {
    const b = ev.target.closest('.celula'); if (!b) return
    estiloAtivo = b.dataset.estilo; renderEstilos()
  })
  abasEl.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return
    estiloAtivo = b.dataset.estilo; renderEstilos()
  })
  document.getElementById('copiar').addEventListener('click', async () => {
    if (!escolhido) return
    const svg = dados.dados[escolhido].svgs[estiloAtivo]
    try {
      await navigator.clipboard.writeText(svg)
      statusCopia.textContent = 'SVG copied'
    } catch {
      statusCopia.textContent = 'Copy failed'
    }
    setTimeout(() => { statusCopia.textContent = '' }, 1600)
  })
  document.getElementById('voltar').addEventListener('click', abrirEscolha)

  const params = new URLSearchParams(location.search)
  const inicial = params.get('pick')
  const estiloPedido = params.get('estilo')
  if (inicial && dados.dados[inicial]) abrirUso(inicial, estiloPedido)
</script>
</body>
</html>
`
}
