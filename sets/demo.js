// Demo set shipped with icon-design. It shows the vocabulary and the three
// corner styles; real projects keep their own glyph file.

import { caminho, circulo, contorno, linha, ponto, retangulo } from '../src/index.js'

function folha(e, x, y, w, h, dobra) {
  const fx = x + w - dobra
  return [
    contorno([[x, y], [fx, y], [x + w, y + dobra], [x + w, y + h], [x, y + h]], [e.r, 0, 0, e.r, e.r]),
    contorno([[fx, y], [fx, y + dobra], [x + w, y + dobra]], e.rp, false),
  ]
}

export const GLIFOS = {
  file: {
    rotulo: 'File',
    uso: 'Documento, página ou arquivo',
    forma: 'retrato',
    camadas: (e) => [[
      ...folha(e, 4, 2, 16, 20, 5),
      linha([[8, 12.5], [16, 12.5]], e),
      linha([[8, 16.5], [13, 16.5]], e),
    ]],
  },
  folder: {
    rotulo: 'Folder',
    uso: 'Pasta, projeto ou grupo de arquivos',
    forma: 'paisagem',
    camadas: (e) => [[
      contorno([[2, 4], [9, 4], [11.5, 6.5], [22, 6.5], [22, 20], [2, 20]], [e.r, e.rp, e.rp, e.r, e.r, e.r]),
    ]],
  },
  calendar: {
    rotulo: 'Calendar',
    uso: 'Datas, agenda e prazos',
    forma: 'quadrado',
    camadas: (e) => [[
      retangulo(3, 5, 18, 16, e.r),
      linha([[3, 10], [21, 10]], { ...e, ponta: 0 }),
      linha([[8, 3], [8, 7]], e),
      linha([[16, 3], [16, 7]], e),
      ponto(8, 15), ponto(12, 15), ponto(16, 15),
    ]],
  },
  clock: {
    rotulo: 'Clock',
    uso: 'Horário, duração ou histórico',
    forma: 'circulo',
    camadas: (e) => [[
      circulo(12, 12, 10),
      linha([[12, 6.5], [12, 12], [16, 14.5]], e, e.rp),
    ]],
  },
  shield: {
    rotulo: 'Shield',
    uso: 'Proteção, permissão ou segurança',
    forma: 'retrato',
    camadas: (e) => [[
      contorno(
        [[12, 2.5], [19.5, 5.5], [19.5, 10.5], [18.5, 14.8], [16.2, 17.6], [12, 21], [7.8, 17.6], [5.5, 14.8], [4.5, 10.5], [4.5, 5.5]],
        [e.rp, e.r, e.r, e.rp, e.rp, e.r, e.rp, e.rp, e.r, e.r],
      ),
      linha([[8.5, 12], [11, 14.5], [15.5, 10]], e),
    ]],
  },
  user: {
    rotulo: 'User',
    uso: 'Pessoa, conta ou perfil',
    forma: 'retrato',
    camadas: () => [[
      circulo(12, 7.5, 3.5),
      contorno([[5, 20.5], [5.3, 18.4], [7.6, 16.2], [12, 14.5], [16.4, 16.2], [18.7, 18.4], [19, 20.5]], 2.5, false),
    ]],
  },
  lock: {
    rotulo: 'Lock',
    uso: 'Privado, bloqueado ou protegido',
    forma: 'retrato',
    camadas: (e) => [[
      retangulo(4.5, 10, 15, 11, e.r),
      contorno([[8, 10], [8, 3], [16, 3], [16, 10]], [0, Math.min(e.r + 1, 4), Math.min(e.r + 1, 4), 0], false),
      linha([[12, 14], [12, 17]], e),
    ]],
  },
  search: {
    rotulo: 'Search',
    uso: 'Busca e filtro',
    forma: 'livre',
    camadas: (e) => [[
      circulo(10.8, 10.8, 6.3),
      linha([[15.5, 15.5], [21, 21]], e),
    ]],
  },
  copy: {
    rotulo: 'Copy',
    uso: 'Copiar texto ou bloco',
    forma: 'quadrado',
    camadas: (e) => [
      [retangulo(3, 3, 12, 12, e.r)],
      { opaco: true, m: [retangulo(9, 9, 12, 12, e.r)] },
    ],
  },
  check: {
    rotulo: 'Check',
    uso: 'Concluído ou confirmado',
    forma: 'livre',
    camadas: (e) => [[
      linha([[4.5, 12.5], [9.5, 17.5], [19.5, 6.5]], e, e.rp),
    ]],
  },
  arrowUp: {
    rotulo: 'Up arrow',
    uso: 'Enviar, subir ou avançar',
    forma: 'livre',
    camadas: (e) => [[
      linha([[12, 20], [12, 4]], e),
      linha([[6, 10], [12, 4], [18, 10]], e),
    ]],
  },
  sparkle: {
    rotulo: 'Sparkle',
    uso: 'IA, destaque ou sugestão',
    forma: 'livre',
    camadas: (e) => [[
      e.r === 0
        ? contorno([[12, 3], [14.1, 9.9], [21, 12], [14.1, 14.1], [12, 21], [9.9, 14.1], [3, 12], [9.9, 9.9]], 0)
        : caminho('M12 3Q13.5 10.5 21 12Q13.5 13.5 12 21Q10.5 13.5 3 12Q10.5 10.5 12 3Z'),
    ]],
  },
}

export default GLIFOS
