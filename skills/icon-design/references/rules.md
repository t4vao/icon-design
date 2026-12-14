# icon-design rules

An icon is like a stamp from the same office: same size, same ink, same stroke. The eye should recognize it before reading the label.

## Grid

- Canvas **24 × 24**, `viewBox="0 0 24 24"`.
- **Live area 20 × 20**: nothing outside 2 to 22 on either axis (the validator checks every coordinate).
- **Key shapes** for equal optical size:
  - circle diameter 20;
  - square 18 (from 3 to 21);
  - portrait 16 × 20 (pages, documents, buildings, locks);
  - landscape 20 × 16 (folders).
  A circle must be larger than a square because a circle of the same size looks smaller.
- Coordinates in 0.5 steps when possible. Curves may leave the grid if they look better.
- Prefer shapes that vertexize cleanly with `contorno`, so the corner radius can change per style.

## Stroke

- **One stroke: 1.5**, centered on the path, no fill, `currentColor`.
  At 16 px it becomes 1 px, which keeps the icon crisp next to interface text.
- Use sizes **16, 20 and 24 px** (48 only in empty states and illustrations).
- A dot is a circle with radius 0.4 (never a zero-length line, which disappears with flat caps).
- The SVG root gets `stroke-linecap` and `stroke-linejoin` from the style; glyphs do not set them.

## Corners: three styles, one drawing

| Style | Large radius (shapes ≥ 8) | Small radius | Cap and join |
|---|---|---|---|
| sharp | 0 | 0 | flat and mitred; open lines grow half a stroke to end at the same place |
| rounded (default) | 3 | 1.5 | round |
| pill | 4.5 | 2.25 | round |

- Radii and caps live in `ESTILOS` in `icon-design`. In glyph code always use `e.r` and `e.rp`; never write a fixed radius for a new shape.
- For polygons and boxes use `contorno(pontos, raios)` / `retangulo(x, y, w, h, e.r)`. Arrays of radii let one icon have large corners on the shell and small corners on details.
- Open lines use `linha(pontos, e)`; it handles the sharp-style half-stroke extension automatically.
- Curved shapes that are genuinely circles stay circles in every style; only corners and ends change.
- The app can switch the whole interface with `<EstiloIcones estilo="pill">` (or `sharp` / `rounded`).

## Space

- **3 units between axes** of separate parts (1.5 units of visible gap). Anything closer sticks together at 16 px.
- Overlapping parts use **layers**: the top layer cuts a 1.5-unit clear gap around itself in the layers below. `opaco` also hides what is inside it (a magnifier lens, the front page of a copy icon). The mask is 3 strokes wide.
- Internal detail stays at least 4 units from the edge.

## Metaphor

- **One idea per icon**, the most direct one for the project's context.
- Before drawing, list 3 metaphors and choose one after asking the person. If an idea needs two, it is probably a label, not an icon.
- No letters or numbers inside the icon unless the character is the meaning (bold, italic).
- People have no marked gender.
- State (active, selected) is color and row background, never a filled glyph.

## Accessibility

- Decorative icon beside a label: `aria-hidden` (default of `<Icone>`).
- Icon-only button: pass `titulo` or put `aria-label` on the button.

## The tired-eyes test

Before accepting a new icon: look at it at 16 px and squint. If an area turns into a blob, it has too much detail. Compare side by side with the simplest page and folder in the set: it must not look heavier, lighter, larger or smaller.

## Quality checklist

Run `npx icon-design validate --set <glyph file>` and the project tests. It checks:

- every glyph has `rotulo`, `uso` and a known `forma`;
- only `<path>` and `<circle>` with absolute commands (`M L C Q A Z`);
- no `fill`, `stroke`, `transform`, `style`, or fixed hex colors inside glyph markup;
- every coordinate and circle fits the live area (2 to 22);
- exported SVG uses `currentColor` and `viewBox="0 0 24 24"`;
- sharp, rounded and pill actually produce different drawings across the set.

Then review the gallery visually at 16, 20 and 24 px, light and dark, with the grid on.

## Where these rules come from

- [Fluid Functionalism Icons](https://icons.fluidfunctionalism.com): 24 grid, 3 units between parts, circle 20 and square 18, three corner styles.
- [Fluid Functionalism craft (MIT)](https://github.com/mickadesign/fluid-functionalism): key shapes 20, 18, 20 × 16 and 16 × 20, 1.5 stroke, layered knockouts. Ideas reimplemented from scratch; no glyph copied.
- [Lucide specification](https://lucide.dev/contribute/icons/specification) and [design principles](https://lucide.dev/contribute/icons/design-principles.md): radius by shape size, minimum gap, blur test, equal weight with circle and square.
- [Tabler design guide](https://docs.tabler.io/icons/design-guide.md): 1 unit margin, dot as short line, SVG attributes.
- [Apple HIG, Icons](https://developer.apple.com/design/human-interface-guidelines/icons): familiar metaphor, weight matching text, optical center, no text, accessible label.
- [GovTech Singapore Iconography](https://designsystem.tech.gov.sg/foundations/iconography): 20 live area with 2 units of breathing room.

## Adding an icon by hand (when not using the picker)

1. Add the glyph to `GLIFOS` using `contorno`, `linha`, `retangulo`, `circulo` and `ponto` from `icon-design`, with absolute commands only.
2. `npx icon-design validate --set <glyph file>` and the project tests.
3. `npx icon-design gallery --set <glyph file> --out <gallery.html>` and check all three styles, grid on, light and dark, 16 px.
