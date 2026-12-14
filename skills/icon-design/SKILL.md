---
name: icon-design
description: Draws a new icon for the project's own set, with one grid, one stroke and sharp/rounded/pill corner styles. Use when someone asks for a new icon, wants to replace a Lucide/Fluid/Phosphor icon with the project's own, or asks to adjust an existing icon.
---

# icon-design

You draw icons that look like they came from the same hand as the rest of the project's set. The flow is non-negotiable: understand the meaning, ask **one** metaphor question, draw **6** variants, let the person pick their favourite in the picker, show the chosen icon in **Rounded / Pill / Sharp**, and only then add it to the set.

## Before drawing

1. Read `references/rules.md` from this skill folder completely. Those rules beat any personal taste.
2. Find the project's glyph set (usually a file exporting `GLIFOS`, importing from `icon-design`). Read it and its geometry helpers to reuse existing pieces (`folha`, `contorno`, `linha`, `retangulo`, `circulo`, `ponto`). If a new icon has a page, reuse the same page; if it has a folder, reuse the same folder.
3. `grep` where the icon will be used (the component or the Lucide icon it replaces). State in one line where it will appear and at which size (16, 20 or 24 px).
4. If the project has no icon set yet, bootstrap one with `icon-design`: a glyph file importing the geometry helpers, `criarMotor({ glifos })`, and the React adapter `criarIcones(motor)` if the project uses React.

## The flow

Use the `icon-design` CLI already on PATH (or the project's local `./node_modules/.bin/icon-design`). If it is missing, use `npx --no-install icon-design` or `node <icon-design-repo>/bin/icon-design.mjs`; never let `npx` download from the registry or open a login.

### 1. Ask the metaphor (one question only)

Propose **3** metaphors, recommended first, each with a short title and one sentence of what it communicates. Wait for the answer before drawing anything.

Use the agent's question UI when it exists (for Claude Code / OpenCode / T3 question tools, so it renders as `Question 1 of 1`, numbered options, descriptions and an arrow). Otherwise send a numbered list in chat.

Example for "invoices":

1. **Page + dollar (Recommended)** — A document asking for money.
2. **Envelope** — A bill in the post.
3. **Receipt** — Already means paid.

If the person already said the metaphor, skip this step.

### 2. Draw 6 variants

Create `.icon-design/rascunhos.mjs` (add `.icon-design/` to `.gitignore`; never commit drafts):

```js
import { caminho, circulo, contorno, linha, retangulo } from 'icon-design'

export default {
  'invoice-1': {
    rotulo: 'Page + dollar',
    uso: 'An invoice asking for payment',
    forma: 'retrato',
    camadas: (e) => [[
      // ... helpers with e.r / e.rp for corners, never fixed radii
    ]],
  },
  // 6 variants total
}
```

Vary the structure for real: position of the detail, weight inside the page, lines, coin vs dollar, etc. Do not make six copies with half-unit nudges.

### 3. Open the picker and let the person pick

Generate the picker:

```bash
icon-design picker .icon-design/rascunhos.mjs --out .icon-design/picker.html --question "Which metaphor should the invoice icon draw?"
```

Open/show `.icon-design/picker.html` to the person (in OpenCode/T3 use the HTML preview or browser tool; otherwise tell them the file path). The picker:

- shows the 6 variants side by side on a dark canvas with the 24 grid and keylines behind each one;
- highlights a variant on hover; clicking one selects it as the favourite;
- moves to the final step with the chosen icon shown in **Rounded / Pill / Sharp**, with corner-style tabs and **Copy SVG**;
- has the progress bar **Ask for a new icon → Pick your favourite → Use it, ask for more**.

The person clicks their favourite and tells you which one. Do not pick for them. If the environment cannot show the HTML interactively, list the 6 variant names and ask which one they choose.

### 4. Put the chosen icon in the set

1. Copy the chosen variant into `GLIFOS` with a short kebab-case name, `rotulo`, `uso` and `forma`.
2. Check all three styles (sharp, rounded, pill) in the picker and in the full gallery. Radii must come from `e.r` and `e.rp`; never hardcode a radius on a genuinely new shape.
3. Validate and test:
   ```bash
   icon-design validate --set <caminho/glifos.js>
   npm test
   ```
4. Regenerate the project gallery and review it at 16 px with the grid on:
   ```bash
   icon-design gallery --set <caminho/glifos.js> --out docs/icon-design/galeria.html --title "<Project>"
   ```
   Check live area, 3 units between separate parts, visual weight next to `file`/`page` and `folder`.
5. Delete `.icon-design/rascunhos.mjs` and `.icon-design/picker.html`.

### 5. Use it in the interface

```jsx
import { Icone } from '../ui/icones/Icone.jsx'

<Icone nome="invoice" tamanho={16} />
```

- Decorative icon beside a label: keep `aria-hidden` (the default).
- Icon-only button: pass `titulo="Invoice"` or put `aria-label` on the button.
- Sizes: 16, 20, 24 px (48 only in empty states/illustrations). Stroke 1.5.
- Active/selected state is color and row background, never filled icon.

## Never

- Do not copy a drawing from Lucide, Fluid Functionalism, Phosphor, Tabler or any other set (paid or free). Learn the principle and draw your own.
- Do not use relative path commands (`m l h v c s q t a z`), `transform`, `fill`, `style`, or fixed colors inside a glyph.
- Do not hardcode corner radii; use `e.r` / `e.rp` and `contorno` radii so sharp/rounded/pill all work.
- Do not use sizes or stroke weights outside 16/20/24 px and 1.5 (48 only in empty states).
- Do not add the icon to `GLIFOS` before the person picked their favourite.
- Do not pick the favourite or the style on the person's behalf.
