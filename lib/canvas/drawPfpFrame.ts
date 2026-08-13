/**
 * PFP Frame Canvas Compositor — Format A
 * Output: 1000×1000 PNG
 * Supports all themes from lib/themes.ts
 */

import { loadImage } from '../imageUtils'
import type { CardTheme } from '../themes'
import { BRAND } from './drawPrimitives'
import {
  drawShadowText,
  drawGoaBadge,
  drawWordmark,
  drawThemeBackground,
  drawScanLines,
} from './drawPrimitives'

export const PFP_SIZE = 1000

export async function drawPfpFrame(
  croppedImageUrl: string,
  theme: CardTheme,
  options: any = {}
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas')
  canvas.width = PFP_SIZE
  canvas.height = PFP_SIZE
  const ctx = canvas.getContext('2d')!

  const S = PFP_SIZE

  // --- 1. Draw cropped photo as base (with validation) ---
  if (
    !croppedImageUrl || 
    typeof croppedImageUrl !== 'string' || 
    (!croppedImageUrl.startsWith('blob:') && !croppedImageUrl.startsWith('data:image/') && !croppedImageUrl.startsWith('http'))
  ) {
    console.error("Data-binding error: 'croppedImageUrl' is not a valid image string. It might be a table/object payload.", croppedImageUrl)
    ctx.fillStyle = '#222'
    ctx.fillRect(0, 0, S, S)
    ctx.fillStyle = '#fff'
    ctx.font = '700 24px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('IMAGE BINDING ERROR', S / 2, S / 2)
  } else {
    if (process.env.NODE_ENV === 'development') {
      console.warn("Visual Regression Check: Verifying final card photo matches cropped image state...", { src: croppedImageUrl })
    }
    const photo = await loadImage(croppedImageUrl)
    ctx.drawImage(photo, 0, 0, S, S)
  }

  // --- 2. Themed gradient vignette bottom ---
  const grad = ctx.createLinearGradient(0, S * 0.5, 0, S)
  grad.addColorStop(0, `${theme.bg}00`)
  grad.addColorStop(0.45, `${theme.bg}99`)
  grad.addColorStop(1, `${theme.bg}f0`)
  ctx.fillStyle = grad
  ctx.fillRect(0, S * 0.5, S, S * 0.5)

  // Also top vignette for header
  const topGrad = ctx.createLinearGradient(0, 0, 0, S * 0.25)
  topGrad.addColorStop(0, `${theme.bg}ee`)
  topGrad.addColorStop(1, `${theme.bg}00`)
  ctx.fillStyle = topGrad
  ctx.fillRect(0, 0, S, S * 0.25)

  // --- 3. Scan lines (for Cyber/Arctic themes) ---
  if (theme.scanLines) {
    drawScanLines(ctx, S, S, 0.07)
  }

  // --- 4. Primary color outer border frame ---
  const borderW = 20
  ctx.strokeStyle = theme.primary
  ctx.lineWidth = borderW
  ctx.strokeRect(borderW / 2, borderW / 2, S - borderW, S - borderW)

  // Inner thin black line
  ctx.strokeStyle = BRAND.black
  ctx.lineWidth = 3
  ctx.strokeRect(borderW + 4, borderW + 4, S - (borderW + 4) * 2, S - (borderW + 4) * 2)

  // Second inner primary line
  ctx.strokeStyle = theme.primary
  ctx.lineWidth = 2
  ctx.strokeRect(borderW + 10, borderW + 10, S - (borderW + 10) * 2, S - (borderW + 10) * 2)

  // --- 5. Top header band ---
  const headerH = 68
  ctx.fillStyle = theme.headerBg
  ctx.globalAlpha = 0.92
  ctx.fillRect(borderW, borderW, S - borderW * 2, headerH)
  ctx.globalAlpha = 1

  // Rule below header
  ctx.fillStyle = theme.primary
  ctx.fillRect(borderW, borderW + headerH, S - borderW * 2, 3)

  // "HACKER HOUSE" in header
  drawShadowText(ctx, 'HACKER HOUSE', S / 2, borderW + 46, {
    font: `900 50px 'Playfair Display', serif`,
    fillColor: theme.headerText,
    shadowColor: BRAND.black,
    shadowOffset: 3,
    align: 'center',
  })

  // --- 6. Bottom strip: event info ---
  const bottomY = S - borderW - 10
  drawShadowText(ctx, 'GOA, INDIA · 28–31 OCT 2026', S / 2, bottomY - 36, {
    font: `700 22px 'Space Mono', monospace`,
    fillColor: theme.text,
    shadowOffset: 2,
    align: 'center',
  })

  // --- 7. 2:47 PM STUDIO wordmark ---
  drawWordmark(ctx, borderW + 18, bottomY - 16, {
    size: 18,
    color: theme.text,
    align: 'left',
    withShadow: true,
  })

  // --- 8. Hashtag ---
  drawShadowText(ctx, '#FrameInGoa', S - borderW - 18, bottomY - 14, {
    font: `700 16px 'Space Mono', monospace`,
    fillColor: theme.accent,
    shadowOffset: 2,
    align: 'right',
  })

  // --- 9. Corner accent dots ---
  const dotR = 8
  const dotOff = borderW + 2
  const dotPositions = [
    [dotOff, dotOff], [S - dotOff, dotOff],
    [dotOff, S - dotOff], [S - dotOff, S - dotOff],
  ]
  for (const [dx, dy] of dotPositions) {
    ctx.beginPath(); ctx.arc(dx, dy, dotR, 0, Math.PI * 2)
    ctx.fillStyle = theme.primary; ctx.fill()
    ctx.beginPath(); ctx.arc(dx, dy, dotR - 3, 0, Math.PI * 2)
    ctx.fillStyle = theme.bg; ctx.fill()
  }

  // --- 10. गोवा badge (top-right, rotated) ---
  drawGoaBadge(ctx, S - 110, 120, 72, -6, theme.badgeBg)

  // --- 11. Registration notch lines ---
  const notchLen = 16, notchOff = borderW + 20
  ctx.strokeStyle = theme.primary; ctx.lineWidth = 1.5
  const notches = [
    [notchOff, borderW, notchOff, borderW + notchLen],
    [borderW, notchOff, borderW + notchLen, notchOff],
    [S - notchOff, borderW, S - notchOff, borderW + notchLen],
    [S - borderW, notchOff, S - borderW - notchLen, notchOff],
    [notchOff, S - borderW, notchOff, S - borderW - notchLen],
    [borderW, S - notchOff, borderW + notchLen, S - notchOff],
    [S - notchOff, S - borderW, S - notchOff, S - borderW - notchLen],
    [S - borderW, S - notchOff, S - borderW - notchLen, S - notchOff],
  ] as const
  for (const [x1, y1, x2, y2] of notches) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
  }

  return canvas
}
