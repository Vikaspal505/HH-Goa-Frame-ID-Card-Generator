/**
 * Canvas Drawing Primitives
 * Reusable drawing functions for both PFP Frame and ID Card formats.
 * All display type gets hard offset black drop-shadow (no blur), matching the poster-print aesthetic.
 */

import type { CardTheme } from '../themes'

export const BRAND = {
  green: '#164A2E',
  gold: '#F5C518',
  pink: '#E8198B',
  black: '#0A0A0A',
  white: '#FFFFFF',
} as const

/** Parse a hex color and return rgba() with given alpha */
function hexAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

/**
 * Draw text with a hard offset black drop-shadow (no blur — poster print look)
 */
export function drawShadowText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    font: string
    fillColor?: string
    shadowColor?: string
    shadowOffset?: number
    align?: CanvasTextAlign
    baseline?: CanvasTextBaseline
    maxWidth?: number
  }
) {
  const {
    font,
    fillColor = BRAND.gold,
    shadowColor = BRAND.black,
    shadowOffset = 3,
    align = 'left',
    baseline = 'alphabetic',
    maxWidth,
  } = opts

  ctx.save()
  ctx.font = font
  ctx.textAlign = align
  ctx.textBaseline = baseline

  // Hard drop shadow (offset, no blur)
  ctx.shadowColor = 'transparent'
  ctx.fillStyle = shadowColor
  if (maxWidth !== undefined) {
    ctx.fillText(text, x + shadowOffset, y + shadowOffset, maxWidth)
  } else {
    ctx.fillText(text, x + shadowOffset, y + shadowOffset)
  }

  // Main text
  ctx.fillStyle = fillColor
  if (maxWidth !== undefined) {
    ctx.fillText(text, x, y, maxWidth)
  } else {
    ctx.fillText(text, x, y)
  }

  ctx.restore()
}

/**
 * Draw the "गोवा" badge — configurable color badge with white outline, black hard shadow, rotated
 */
export function drawGoaBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotationDeg: number = -6,
  badgeColor: string = BRAND.pink
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((rotationDeg * Math.PI) / 180)

  // Hard black shadow (offset circle)
  ctx.beginPath()
  ctx.arc(4, 4, radius, 0, Math.PI * 2)
  ctx.fillStyle = BRAND.black
  ctx.fill()

  // White outline ring
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fillStyle = BRAND.white
  ctx.fill()

  // Badge fill
  ctx.beginPath()
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2)
  ctx.fillStyle = badgeColor
  ctx.fill()

  // "गोवा" text — Devanagari
  const fontSize = Math.round(radius * 0.72)
  ctx.font = `900 ${fontSize}px 'Playfair Display', serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Hard shadow offset for the text on the badge
  ctx.fillStyle = BRAND.black
  ctx.fillText('गोवा', 2, 2)

  ctx.fillStyle = BRAND.white
  ctx.fillText('गोवा', 0, 0)

  ctx.restore()
}

/**
 * Draw "2:47 PM STUDIO" wordmark in Space Mono
 */
export function drawWordmark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: {
    size?: number
    color?: string
    align?: CanvasTextAlign
    baseline?: CanvasTextBaseline
    withShadow?: boolean
  } = {}
) {
  const {
    size = 22,
    color = BRAND.gold,
    align = 'left',
    baseline = 'alphabetic',
    withShadow = true,
  } = opts

  const topFont = `700 ${Math.round(size * 0.75)}px 'Space Mono', monospace`
  const botFont = `700 ${Math.round(size * 0.55)}px 'Space Mono', monospace`
  const lineH = Math.round(size * 0.82)

  if (withShadow) {
    drawShadowText(ctx, '2:47 PM', x, y, { font: topFont, fillColor: color, align, baseline })
    drawShadowText(ctx, 'STUDIO', x, y + lineH, { font: botFont, fillColor: color, align, baseline })
  } else {
    ctx.save()
    ctx.font = topFont
    ctx.textAlign = align
    ctx.textBaseline = baseline
    ctx.fillStyle = color
    ctx.fillText('2:47 PM', x, y)
    ctx.font = botFont
    ctx.fillText('STUDIO', x, y + lineH)
    ctx.restore()
  }
}

/**
 * Draw a horizontal rule / divider line
 */
export function drawRule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  color: string = BRAND.gold,
  thickness: number = 2
) {
  ctx.save()
  ctx.fillStyle = color
  ctx.fillRect(x, y, width, thickness)
  ctx.restore()
}

/**
 * Draw a rounded rectangle (polyfill)
 */
export function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fillStyle?: string,
  strokeStyle?: string,
  lineWidth?: number
) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()

  if (fillStyle) {
    ctx.fillStyle = fillStyle
    ctx.fill()
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle
    ctx.lineWidth = lineWidth ?? 2
    ctx.stroke()
  }
  ctx.restore()
}

/**
 * Fit text into a max width — returns the largest font size that fits
 */
export function fitTextSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  fontTemplate: (size: number) => string,
  maxSize: number,
  minSize: number = 12
): number {
  for (let size = maxSize; size >= minSize; size -= 1) {
    ctx.font = fontTemplate(size)
    const m = ctx.measureText(text)
    if (m.width <= maxWidth) return size
  }
  return minSize
}

/**
 * Draw scan-line texture over the canvas (for Cyber/Arctic themes)
 */
export function drawScanLines(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha: number = 0.06
) {
  ctx.save()
  ctx.globalAlpha = alpha
  for (let y = 0; y < height; y += 4) {
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, y, width, 1)
  }
  ctx.globalAlpha = 1
  ctx.restore()
}

/**
 * Fill a canvas background with a gradient matching the theme
 */
export function drawThemeBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: CardTheme
) {
  ctx.save()
  const grad = ctx.createLinearGradient(width * 0.2, 0, width * 0.8, height)

  // Parse bg and create subtle gradient from slightly lighter → main → darker
  grad.addColorStop(0, lightenHex(theme.bg, 0.08))
  grad.addColorStop(0.5, theme.bg)
  grad.addColorStop(1, darkenHex(theme.bg, 0.15))

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

/** Lighten a hex color by a factor (0–1) */
function lightenHex(hex: string, factor: number): string {
  const r = Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) + 255 * factor))
  const g = Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) + 255 * factor))
  const b = Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) + 255 * factor))
  return `rgb(${r},${g},${b})`
}

/** Darken a hex color by a factor (0–1) */
function darkenHex(hex: string, factor: number): string {
  const r = Math.max(0, Math.round(parseInt(hex.slice(1, 3), 16) * (1 - factor)))
  const g = Math.max(0, Math.round(parseInt(hex.slice(3, 5), 16) * (1 - factor)))
  const b = Math.max(0, Math.round(parseInt(hex.slice(5, 7), 16) * (1 - factor)))
  return `rgb(${r},${g},${b})`
}
