// Shared HTML helpers for the gallery and the picker.

export const esc = (t) => String(t)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

// 24-grid with live area, four keyshapes and diagonals. CSS sets the colors.
export function gradeSvg({ classe = 'grade' } = {}) {
  const linhas = Array.from({ length: 23 }, (_, i) => `<path d="M${i + 1} 0V24M0 ${i + 1}H24"/>`).join('')
  return `<svg class="${classe}" viewBox="0 0 24 24" aria-hidden="true">
    <g class="linhas">${linhas}</g>
    <rect class="viva" x="2" y="2" width="20" height="20"/>
    <circle class="chave" cx="12" cy="12" r="10"/>
    <rect class="chave" x="3" y="3" width="18" height="18"/>
    <rect class="chave" x="4" y="2" width="16" height="20"/>
    <rect class="chave" x="2" y="4" width="20" height="16"/>
    <path class="diagonal" d="M2 2L22 22M22 2L2 22"/>
  </svg>`
}

export function rotuloEstilo(estilo) {
  return { sharp: 'Sharp', rounded: 'Rounded', pill: 'Pill' }[estilo] ?? estilo
}
