// React adapter: createBomponentes from a motor.
// Usage:
//   const { Icone, EstiloIcones } = criarIcones(motor)
//   <EstiloIcones estilo="pill"><Icone nome="page" /></EstiloIcones>

import { createContext, createElement, useContext, useId, useMemo } from 'react'

export function criarIcones(motor) {
  const EstiloContexto = createContext(motor.estiloPadrao)

  function EstiloIcones({ estilo = motor.estiloPadrao, children }) {
    return createElement(EstiloContexto.Provider, { value: estilo }, children)
  }

  function Icone({ nome, tamanho = 16, estilo, traco = motor.traco, titulo, className, style, ...resto }) {
    const doContexto = useContext(EstiloContexto)
    const qual = estilo ?? doContexto
    const base = `ic${useId().replace(/[^a-zA-Z0-9]/g, '')}`
    const { estilo: e, camadas } = useMemo(() => motor.desenhar(nome, qual), [motor, nome, qual])

    const acessivel = titulo
      ? { role: 'img', 'aria-label': titulo }
      : { 'aria-hidden': 'true', focusable: 'false' }

    return createElement(
      'svg',
      {
        width: tamanho,
        height: tamanho,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: traco,
        strokeLinecap: e.cap,
        strokeLinejoin: e.join,
        strokeMiterlimit: e.join === 'miter' ? (e.miterlimit ?? 4) : undefined,
        className,
        style: { flexShrink: 0, ...style },
        ...acessivel,
        ...resto,
      },
      camadas.map((camada, i) => {
        const corpo = camada.m.join('')
        const acima = camadas.slice(i + 1)
        if (!acima.length) {
          return createElement('g', { key: i, dangerouslySetInnerHTML: { __html: corpo } })
        }
        const id = `${base}-${i}`
        return createElement(
          'g',
          { key: i },
          createElement(
            'mask',
            { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 24, height: 24 },
            createElement('rect', { width: 24, height: 24, fill: 'white', stroke: 'none' }),
            acima.map((c, k) => createElement('g', {
              key: k,
              stroke: 'black',
              strokeWidth: traco * motor.corte,
              fill: c.opaco ? 'black' : 'none',
              dangerouslySetInnerHTML: { __html: c.m.join('') },
            })),
          ),
          createElement('g', { mask: `url(#${id})`, dangerouslySetInnerHTML: { __html: corpo } }),
        )
      }),
    )
  }

  return { Icone, EstiloIcones, EstiloContexto }
}

export default criarIcones
