// Six invoice variants used to demonstrate the picker flow.
// Run: node bin/icon-design.mjs picker examples/rascunhos-fatura.mjs --out docs/picker.html

import { caminho, circulo, contorno, linha, ponto, retangulo } from '../src/index.js'

function folha(e, x, y, w, h, dobra) {
  const fx = x + w - dobra
  return [
    contorno([[x, y], [fx, y], [x + w, y + dobra], [x + w, y + h], [x, y + h]], [e.r, 0, 0, e.r, e.r]),
    contorno([[fx, y], [fx, y + dobra], [x + w, y + dobra]], e.rp, false),
  ]
}

const cifrao = (e, cx, cy) => [
  caminho(`M${cx - 2.2} ${cy - 1.6}Q${cx} ${cy - 3.6} ${cx + 2.2} ${cy - 1.6}Q${cx + 2.2} ${cy} ${cx} ${cy}Q${cx - 2.2} ${cy} ${cx - 2.2} ${cy + 1.6}Q${cx} ${cy + 3.6} ${cx + 2.2} ${cy + 1.6}`),
  linha([[cx, cy - 4.4], [cx, cy + 4.4]], e),
]

export default {
  'fatura-1': {
    rotulo: 'Page + dollar',
    uso: 'Folha com cifrão no centro',
    forma: 'retrato',
    camadas: (e) => [[
      ...folha(e, 4, 2, 16, 20, 5),
      ...cifrao(e, 12, 14),
    ]],
  },
  'fatura-2': {
    rotulo: 'Page + coin',
    uso: 'Folha com moeda no canto',
    forma: 'retrato',
    camadas: (e) => [
      [...folha(e, 3.5, 2.5, 13, 19, 4.5), linha([[7, 12], [11.5, 12]], e), linha([[7, 16], [10, 16]], e)],
      { opaco: true, m: [circulo(16.5, 15.5, 4), ...cifrao(e, 16.5, 15.5)] },
    ],
  },
  'fatura-3': {
    rotulo: 'Page + dollar lines',
    uso: 'Folha com cifrão e linha de total',
    forma: 'retrato',
    camadas: (e) => [[
      ...folha(e, 4, 2, 16, 20, 5),
      ...cifrao(e, 12, 11.5),
      linha([[8, 17], [16, 17]], e),
    ]],
  },
  'fatura-4': {
    rotulo: 'Page + dollar header',
    uso: 'Folha com cifrão no topo e linhas de itens',
    forma: 'retrato',
    camadas: (e) => [[
      ...folha(e, 4, 2, 16, 20, 5),
      ...cifrao(e, 12, 10.5),
      linha([[8, 16], [16, 16]], e),
      linha([[8, 18.8], [13, 18.8]], e),
    ]],
  },
  'fatura-5': {
    rotulo: 'Receipt + dollar',
    uso: 'Recibo com borda serrilhada e cifrão',
    forma: 'retrato',
    camadas: (e) => [[
      contorno([[5, 2.5], [19, 2.5], [19, 21.5], [16.4, 19.8], [13.8, 21.5], [11, 19.8], [8.2, 21.5], [5, 19.8]], [e.r, e.r, e.r, e.rp, e.rp, e.rp, e.rp, e.rp], true),
      ...cifrao(e, 12, 11.5),
    ]],
  },
  'fatura-6': {
    rotulo: 'Receipt + dollar line',
    uso: 'Recibo com cifrão e linha de total',
    forma: 'retrato',
    camadas: (e) => [[
      contorno([[5, 2.5], [19, 2.5], [19, 21.5], [16.4, 19.8], [13.8, 21.5], [11, 19.8], [8.2, 21.5], [5, 19.8]], [e.r, e.r, e.r, e.rp, e.rp, e.rp, e.rp, e.rp], true),
      ...cifrao(e, 12, 10),
      linha([[8.5, 17], [15.5, 17]], e),
    ]],
  },
}
