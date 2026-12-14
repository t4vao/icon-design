// Icon engine: turns a glyph set into layers and SVG text for every style.

import {
  CORTE,
  ESTILO_PADRAO,
  ESTILOS,
  TRACO,
  normalizarEstilo,
} from './geometria.js'

export const FORMAS = ['circulo', 'quadrado', 'retrato', 'paisagem', 'livre']

export function criarMotor({
  glifos,
  estilos = ESTILOS,
  estiloPadrao = ESTILO_PADRAO,
  traco = TRACO,
  corte = CORTE,
  formas = FORMAS,
} = {}) {
  if (!glifos || typeof glifos !== 'object') throw new Error('icon-design: informe um objeto de glifos')
  const nomes = Object.keys(glifos)

  function desenhar(nome, estilo = estiloPadrao) {
    const glifo = glifos[nome]
    if (!glifo) throw new Error(`Ícone desconhecido: ${nome}`)
    const chave = normalizarEstilo(estilo)
    const e = estilos[chave] ?? estilos[normalizarEstilo(estiloPadrao)] ?? estilos[estiloPadrao]
    if (!e) throw new Error(`Estilo desconhecido: ${estilo}`)
    const camadas = glifo.camadas(e).map((c) => (
      Array.isArray(c) ? { opaco: false, m: c } : { opaco: !!c.opaco, m: c.m }
    ))
    return { estilo: e, camadas }
  }

  // Complete SVG text, for the gallery, the picker, exports and tests.
  function svgTexto(nome, { estilo = estiloPadrao, tamanho = 24, traco: peso = traco, id = nome } = {}) {
    const { estilo: e, camadas } = desenhar(nome, estilo)
    const partes = camadas.map((camada, i) => {
      const acima = camadas.slice(i + 1)
      const corpo = camada.m.join('')
      if (!acima.length) return `<g>${corpo}</g>`
      const mid = `${id}-${e.nome}-${i}`
      const furos = acima.map((c) => `<g stroke="black" stroke-width="${peso * corte}" fill="${c.opaco ? 'black' : 'none'}">${c.m.join('')}</g>`).join('')
      return `<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="white" stroke="none"/>${furos}</mask><g mask="url(#${mid})">${corpo}</g>`
    })
    const miter = e.join === 'miter' ? ` stroke-miterlimit="${e.miterlimit ?? 4}"` : ''
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${peso}" stroke-linecap="${e.cap}" stroke-linejoin="${e.join}"${miter}>${partes.join('')}</svg>`
  }

  function glifo(nome) {
    const g = glifos[nome]
    if (!g) throw new Error(`Ícone desconhecido: ${nome}`)
    return g
  }

  return {
    glifos,
    nomes,
    estilos,
    estiloPadrao: normalizarEstilo(estiloPadrao),
    traco,
    corte,
    formas,
    glifo,
    desenhar,
    svgTexto,
  }
}
