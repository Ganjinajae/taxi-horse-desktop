// The desktop's horse: the lit lamps of a dot-matrix display, like a Korean
// taxi meter's, on no background of its own.
import { COLUMNS, FRAMES, ROWS } from './frames'

export const LIT = '#3dff6a'

/** CSS pixels from one lamp to the next. */
const PITCH = 2.4

export const WIDTH = Math.ceil(COLUMNS * PITCH)
export const HEIGHT = Math.ceil(ROWS * PITCH)

const at = (index: number): string => ((index + 0.5) * PITCH).toFixed(1)

// Each lamp is a zero-length line whose round cap draws the dot.
const lamps = (isOn: (row: number, column: number) => boolean): string => {
  let d = ''
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLUMNS; c++) {
      if (isOn(r, c)) d += `M${at(c)} ${at(r)}h0`
    }
  }
  return d
}

const HORSES = FRAMES.map((rows) => lamps((r, c) => rows[r]?.[c] === '#'))

/** The horse at rest: the first frame, where its legs are under it. */
export const standingSvg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">` +
  `<path d="${HORSES[0] ?? ''}" fill="none" stroke="${LIT}" stroke-width="${PITCH * 0.86}" stroke-linecap="round"/></svg>`

const cache = new Map<number, string>()

/** The whole stride as one SVG; SMIL shows one frame at a time, `strideSeconds` per loop. */
export const horseSvg = (strideSeconds: number): string => {
  const hit = cache.get(strideSeconds)
  if (hit !== undefined) return hit
  const horses = HORSES.map((d, i) => {
    const values = HORSES.map((_, j) => (j === i ? 'visible' : 'hidden')).join(';')
    return (
      `<path d="${d}" visibility="${i === 0 ? 'visible' : 'hidden'}"><animate attributeName="visibility" ` +
      `values="${values}" calcMode="discrete" dur="${strideSeconds}s" repeatCount="indefinite"/></path>`
    )
  }).join('')
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">` +
    `<g fill="none" stroke="${LIT}" stroke-width="${PITCH * 0.86}" stroke-linecap="round">${horses}</g></svg>`
  cache.set(strideSeconds, svg)
  return svg
}
