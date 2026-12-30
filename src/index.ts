import { colord } from 'colord'
import parseColor from 'parse-color'

const parseRgba = (color: string) => {
  const value = color.trim().toLowerCase()
  if (value === 'transparent') return [0, 0, 0, 0]

  const parsed = colord(value)
  if (!parsed.isValid()) {
    // Keep named colors and legacy formats such as HSV and CMYK.
    return parseColor(value).rgba
  }

  // toRgb() would round fractional channels before linearization.
  const { r, g, b, a } = parsed.rgba
  return [r, g, b, a]
}

/**
 * Calculate relative luminance.
 *
 * Use relative luminance definition from W3C
 * https://www.w3.org/TR/2008/REC-WCAG20-20081211/#relativeluminancedef
 * @param color string any color string
 * @param args object optional arguments: ignoreTransparency (default: false)
 */
const getRelativeLuminance = (
  color: string,
  { ignoreTransparency = false } = {},
) => {
  if (!color) {
    throw new TypeError(
      'getRelativeLuminance() needs you to pass the color parameter.',
    )
    // return 0;
  }

  const [r, g, b, a] = parseRgba(color)

  // @TODO: account for alpha values (rgba etc)
  // Lea Verou has a good looking approach:
  // https://github.com/LeaVerou/contrast-ratio
  if (a < 1 && !ignoreTransparency) {
    throw new TypeError(
      'getRelativeLuminance() does not now how to handle transparency.',
    )
  }

  const srgb = [r, g, b].map(value => value / 255)
  const [R, G, B] = srgb.map(value =>
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  )

  const L = 0.2126 * R + 0.7152 * G + 0.0722 * B

  return L
}

export default getRelativeLuminance
