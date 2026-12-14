// Full-set gallery: all icons, three styles, sizes, light/dark, grid and search.

import { gradeSvg, esc, rotuloEstilo } from './html.js'

const TAMANHOS = [16, 20, 24, 36, 48]
const ORDEM = ['sharp', 'rounded', 'pill']

export function gerarGaleria(motor, { titulo = 'icon-design' } = {}) {
  const estilos = ORDEM.filter((e) => motor.estilos[e])
  for (const e of Object.keys(motor.estilos)) if (!estilos.includes(e)) estilos.push(e)
  const padrao = estilos.includes(motor.estiloPadrao) ? motor.estiloPadrao : estilos[0]

  function desenhos(nome, prefixo) {
    return estilos.map((estilo) => {
      const svg = motor.svgTexto(nome, { estilo, id: `${prefixo}-${nome}-${estilo}` })
      return `<span class="desenho est-${estilo}" data-svg="${esc(motor.svgTexto(nome, { estilo, id: `c-${nome}-${estilo}` }))}">${svg.replace('width="24" height="24"', 'width="100%" height="100%"')}</span>`
    }).join('')
  }

  function cartao(nome) {
    const g = motor.glifo(nome)
    return `<button class="cartao" type="button" data-nome="${esc(nome)}" data-busca="${esc(`${nome} ${g.rotulo} ${g.uso}`.toLowerCase())}" title="Copiar SVG de ${esc(g.rotulo)}">
      <span class="palco">${desenhos(nome, 'g')}${gradeSvg()}</span>
      <span class="nome">${esc(g.rotulo)} <code>${esc(nome)}</code></span>
      <span class="uso">${esc(g.uso)}</span>
    </button>`
  }

  const cartoes = motor.nomes.map(cartao).join('\n')
  const amostra = motor.nomes.slice(0, 6).map((nome) => {
    const g = motor.glifo(nome)
    return `<li>${desenhos(nome, 'b')}<span>${esc(g.rotulo)}</span></li>`
  }).join('')

  const botoesEstilo = estilos.map((estilo) => (
    `<button type="button" data-valor="${estilo}" aria-pressed="${String(estilo === padrao)}">${rotuloEstilo(estilo)}</button>`
  )).join('')

  const botoesTamanho = TAMANHOS.map((tamanho) => (
    `<button type="button" data-valor="${tamanho}px" aria-pressed="${String(tamanho === 24)}">${tamanho}</button>`
  )).join('')

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<style>
  :root { color-scheme: light; --fundo: #f7f7f6; --cartao: #fff; --texto: #1b1b1a; --suave: #6f6f6b; --linha: #e6e6e3; --grade: #e9e9f2; --chave: #7aa7ff; --viva: #ff8f8f; }
  body.escuro { color-scheme: dark; --fundo: #121212; --cartao: #1b1b1b; --texto: #ececea; --suave: #9a9a96; --linha: #2a2a2a; --grade: #262633; --chave: #3f6fd0; --viva: #a85050; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Geist, Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; background: var(--fundo); color: var(--texto); }
  header { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 12px 16px; align-items: center; padding: 14px 24px; background: color-mix(in oklab, var(--fundo) 88%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--linha); }
  h1 { font-size: 15px; font-weight: 600; margin: 0 auto 0 0; }
  h1 small { font-size: 12px; font-weight: 400; color: var(--suave); margin-left: 6px; }
  .grupo { display: flex; gap: 2px; padding: 2px; border-radius: 8px; background: var(--linha); }
  .grupo button { border: 0; background: transparent; color: var(--suave); font: inherit; font-size: 13px; padding: 5px 10px; border-radius: 6px; cursor: pointer; }
  .grupo button[aria-pressed="true"] { background: var(--cartao); color: var(--texto); box-shadow: 0 1px 2px rgb(0 0 0 / 0.08); }
  .busca { border: 1px solid var(--linha); background: var(--cartao); color: var(--texto); font: inherit; font-size: 13px; padding: 6px 10px; border-radius: 8px; width: 190px; }
  .busca:focus-visible, .grupo button:focus-visible, .cartao:focus-visible { outline: 2px solid var(--chave); outline-offset: 2px; }
  main { padding: 24px; max-width: 1180px; margin: 0 auto; }
  section { margin-bottom: 32px; }
  h2 { font-size: 13px; font-weight: 600; color: var(--suave); margin: 0 0 12px; }
  .lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; }
  .cartao { display: grid; gap: 6px; text-align: left; border: 1px solid var(--linha); background: var(--cartao); color: inherit; font: inherit; border-radius: 12px; padding: 14px; cursor: copy; transition: border-color 120ms ease; }
  .cartao:hover { border-color: color-mix(in oklab, var(--texto) 25%, var(--linha)); }
  .cartao[hidden] { display: none; }
  .palco { position: relative; display: grid; place-items: center; height: 100px; }
  .palco .desenho svg { width: var(--tam); height: var(--tam); display: block; }
  .grade { position: absolute; inset: 0; margin: auto; width: 100px; height: 100px; fill: none; stroke: var(--grade); stroke-width: 0.06; opacity: 0; pointer-events: none; }
  .grade .linhas { stroke-width: 0.04; opacity: 0.5; }
  .grade .chave { stroke: var(--chave); stroke-width: 0.08; }
  .grade .viva { stroke: var(--viva); stroke-width: 0.08; }
  .grade .diagonal { stroke: var(--chave); stroke-width: 0.05; opacity: 0.45; }
  body.com-grade .grade { opacity: 1; }
  body.com-grade .palco .desenho svg { width: 100px; height: 100px; position: relative; z-index: 1; }
  .nome { font-size: 13px; font-weight: 550; }
  .nome code { font-size: 11px; color: var(--suave); font-weight: 400; margin-left: 4px; }
  .uso { font-size: 12px; color: var(--suave); line-height: 1.4; }
  .desenho { display: none; color: var(--texto); }
  ${estilos.map((e) => `body[data-estilo="${e}"] .est-${e}`).join(', ')} { display: inline-flex; }
  .barra { list-style: none; margin: 0; padding: 8px; width: 250px; border: 1px solid var(--linha); border-radius: 12px; background: var(--cartao); }
  .barra li { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 7px; font-size: 13px; }
  .barra li:first-child { background: var(--linha); }
  .barra .desenho svg { width: 16px; height: 16px; display: block; }
  .aviso { position: fixed; bottom: 20px; left: 50%; translate: -50% 8px; opacity: 0; background: var(--texto); color: var(--fundo); font-size: 13px; padding: 8px 12px; border-radius: 8px; transition: opacity 160ms ease, translate 160ms ease; pointer-events: none; }
  .aviso.ver { opacity: 1; translate: -50% 0; }
  @media (prefers-reduced-motion: reduce) { .aviso, .cartao { transition: none; } }
</style>
</head>
<body data-estilo="${padrao}" style="--tam: 24px">
<header>
  <h1>${esc(titulo)} <small>${motor.nomes.length} ícones</small></h1>
  <div class="grupo" data-grupo="estilo">${botoesEstilo}</div>
  <div class="grupo" data-grupo="tam">${botoesTamanho}</div>
  <div class="grupo" data-grupo="extra">
    <button type="button" data-valor="com-grade" aria-pressed="false">Grade</button>
    <button type="button" data-valor="escuro" aria-pressed="false">Escuro</button>
  </div>
  <input class="busca" type="search" placeholder="Buscar ícone…" aria-label="Buscar ícone">
</header>
<main>
  <section>
    <h2>Na interface, a 16 px ao lado do texto</h2>
    <ul class="barra">${amostra}</ul>
  </section>
  <section>
    <h2>Todos os ícones (clique para copiar o SVG no estilo e tamanho atuais)</h2>
    <div class="lista">
${cartoes}
    </div>
  </section>
</main>
<div class="aviso" role="status" aria-live="polite"></div>
<script>
  const corpo = document.body
  const aviso = document.querySelector('.aviso')
  const cartoes = [...document.querySelectorAll('.cartao')]
  document.querySelectorAll('.grupo').forEach((grupo) => {
    grupo.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return
      const qual = grupo.dataset.grupo
      if (qual === 'extra') {
        const ligado = b.getAttribute('aria-pressed') !== 'true'
        b.setAttribute('aria-pressed', String(ligado)); corpo.classList.toggle(b.dataset.valor, ligado); return
      }
      grupo.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
      if (qual === 'estilo') corpo.dataset.estilo = b.dataset.valor
      if (qual === 'tam') corpo.style.setProperty('--tam', b.dataset.valor)
    })
  })
  document.querySelector('.busca').addEventListener('input', (ev) => {
    const termo = ev.target.value.trim().toLowerCase()
    for (const c of cartoes) c.hidden = termo !== '' && !c.dataset.busca.includes(termo)
  })
  let tempo
  cartoes.forEach((c) => c.addEventListener('click', async () => {
    const svg = c.querySelector('.est-' + corpo.dataset.estilo).dataset.svg
    try { await navigator.clipboard.writeText(svg); aviso.textContent = 'SVG copiado' } catch { aviso.textContent = 'Não deu para copiar aqui' }
    aviso.classList.add('ver'); clearTimeout(tempo); tempo = setTimeout(() => aviso.classList.remove('ver'), 1400)
  }))
</script>
</body>
</html>
`
}
