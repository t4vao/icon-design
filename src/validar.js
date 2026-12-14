// Quality gate: checks structure, live area, absolute commands, colors and
// that the three styles really change the drawings.

const AREA_MIN = 2
const AREA_MAX = 22

export function coordenadas(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? []
  const pontos = []
  let cmd = null
  let i = 0
  const num = () => {
    const valor = Number(tokens[i++])
    if (!Number.isFinite(valor)) throw new Error('coordenada inválida')
    return valor
  }
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) {
      cmd = tokens[i++]
      if (cmd === 'Z') continue
    }
    if (cmd === 'M' || cmd === 'L') pontos.push([num(), num()])
    else if (cmd === 'C') for (let k = 0; k < 3; k++) pontos.push([num(), num()])
    else if (cmd === 'Q') for (let k = 0; k < 2; k++) pontos.push([num(), num()])
    else if (cmd === 'A') {
      num(); num(); num(); num(); num()
      pontos.push([num(), num()])
    } else throw new Error(`comando não permitido: ${cmd}`)
  }
  return pontos
}

export function validar(motor, {
  min = AREA_MIN,
  max = AREA_MAX,
  formas = motor.formas ?? ['circulo', 'quadrado', 'retrato', 'paisagem', 'livre'],
  estilosObrigatorios = ['sharp', 'rounded', 'pill'],
} = {}) {
  const erros = []
  const nomes = motor.nomes
  if (!nomes.length) erros.push('o conjunto não tem glifos')

  for (const nome of nomes) {
    const g = motor.glifo(nome)
    if (!g.rotulo) erros.push(`${nome}: falta rotulo`)
    if (!g.uso) erros.push(`${nome}: falta uso`)
    if (!formas.includes(g.forma)) erros.push(`${nome}: forma desconhecida "${g.forma}"`)
    if (typeof g.camadas !== 'function') erros.push(`${nome}: camadas precisa ser uma função`)
  }

  const estilos = Object.keys(motor.estilos)
  for (const obrigatorio of estilosObrigatorios) {
    if (!estilos.includes(obrigatorio)) erros.push(`estilo obrigatório ausente: ${obrigatorio}`)
  }

  for (const estilo of estilos) {
    for (const nome of nomes) {
      let camadas
      try {
        camadas = motor.desenhar(nome, estilo).camadas
      } catch (erro) {
        erros.push(`${nome} (${estilo}): ${erro.message}`)
        continue
      }
      if (!camadas.length) erros.push(`${nome} (${estilo}): sem camadas`)
      for (const camada of camadas) {
        for (const m of camada.m) {
          if (!/^<(path d="[^"]+"|circle cx="[-\d.]+" cy="[-\d.]+" r="[-\d.]+")\/>$/.test(m)) {
            erros.push(`${nome} (${estilo}): markup inválido: ${m}`)
            continue
          }
          if (/fill=|stroke=|transform=|style=/.test(m)) {
            erros.push(`${nome} (${estilo}): atributo proibido em ${m}`)
          }
          if (m.startsWith('<circle')) {
            const [cx, cy, r] = m.match(/[-\d.]+/g).map(Number)
            if (cx - r < min || cx + r > max || cy - r < min || cy + r > max) {
              erros.push(`${nome} (${estilo}): círculo fora da área viva`)
            }
            continue
          }
          const d = m.match(/d="([^"]+)"/)[1]
          if (/[mlhvcsqtaz]/.test(d)) {
            erros.push(`${nome} (${estilo}): comando relativo em ${d}`)
          }
          try {
            for (const [x, y] of coordenadas(d)) {
              if (x < min || x > max || y < min || y > max) {
                erros.push(`${nome} (${estilo}): coordenada (${x}, ${y}) fora da área viva`)
                break
              }
            }
          } catch (erro) {
            erros.push(`${nome} (${estilo}): ${erro.message}`)
          }
        }
      }
    }
  }

  for (const nome of nomes) {
    for (const estilo of estilos) {
      let svg
      try {
        svg = motor.svgTexto(nome, { estilo })
      } catch (erro) {
        erros.push(`${nome} (${estilo}): ${erro.message}`)
        continue
      }
      if (!svg.includes('viewBox="0 0 24 24"')) erros.push(`${nome} (${estilo}): sem viewBox 24`)
      if (!svg.includes('stroke="currentColor"')) erros.push(`${nome} (${estilo}): sem currentColor`)
      if (/#[0-9a-f]{3,6}/i.test(svg)) erros.push(`${nome} (${estilo}): cor fixa no SVG`)
    }
  }

  // Each pair of styles must differ somewhere in the set.
  const assinatura = (nome, estilo) => JSON.stringify(motor.desenhar(nome, estilo).camadas.map((c) => c.m))
  for (let i = 0; i < estilos.length; i++) {
    for (let j = i + 1; j < estilos.length; j++) {
      const a = estilos[i]
      const b = estilos[j]
      const diferente = nomes.some((nome) => assinatura(nome, a) !== assinatura(nome, b))
      if (!diferente) erros.push(`estilos ${a} e ${b} não produzem desenhos diferentes`)
    }
  }

  return erros
}

export const validarMotor = validar
