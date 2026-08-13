/**
 * ID Card Canvas Compositor — Format B (Badge Layout)
 * Output: 1200×1500 PNG (portrait)
 *
 * Layout inspired by physical event lanyard badges:
 *  - Dark outer background (theme)
 *  - Light card body (rounded corners) floating on dark bg
 *  - Top: logo box (left) + "HACKER HOUSE" header (center) + accent box (right)
 *  - Middle: full-bleed user photo (left ~80%) + colored vertical sidebar (right ~20%)
 *            with rotated "HACKER HOUSE" text
 *  - Bottom: dark pill with large name + role badge
 *  - Footer: procedural barcode + URL/hashtag
 *  - Lanyard clip drawn above the card
 */

import { loadImage } from '../imageUtils'
import type { CardTheme } from '../themes'
import { BRAND } from './drawPrimitives'
import {
  drawShadowText,
  drawGoaBadge,
  drawWordmark,
  drawScanLines,
  drawThemeBackground,
} from './drawPrimitives'

export const CARD_W = 1200
export const CARD_H = 1500

export interface IdCardData {
  name: string
  stackRole: string
  builderTitle: string
}

export interface IdCardOptions {
  scale?: number
  showWatermark?: boolean
  qrCodeUrl?: string | null
}

// ─── helpers ────────────────────────────────────────────────────────────────

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  w: number, h: number,
  r: number
) {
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
}

/** Procedural barcode using a seeded repeating pattern */
function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  width: number, height: number,
  seed: string
) {
  const pattern = [3,1,2,1,4,1,2,3,1,2,1,3,2,1,4,1,1,2,3,1,2,1,2,4,1,3,1,2,1,3,2,1,1,4,1,2,3,1,2,2,1,3,1,4,1,2]
  const total = pattern.reduce((a, b) => a + b, 0)
  const unitW = width / total

  let cx = x
  let isBar = true
  for (const w of pattern) {
    if (isBar) {
      ctx.fillRect(cx, y, unitW * w, height)
    }
    cx += unitW * w
    isBar = !isBar
  }
}

/** Draw a metal lanyard clip above the card */
function drawLanyard(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  cardTopY: number
) {
  // Strap rope (thin lines)
  const ropeTop = 0
  const ropeBottom = cardTopY + 8

  ctx.save()
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(centerX - 3, ropeTop)
  ctx.lineTo(centerX - 3, ropeBottom)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(centerX + 3, ropeTop)
  ctx.lineTo(centerX + 3, ropeBottom)
  ctx.stroke()

  // Metal clip body
  const clipW = 50, clipH = 60
  const clipX = centerX - clipW / 2
  const clipY = cardTopY - clipH

  // Shadow under clip
  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  roundRect(ctx, clipX + 3, clipY + 3, clipW, clipH, 8)
  ctx.fill()

  // Clip body gradient
  const clipGrad = ctx.createLinearGradient(clipX, clipY, clipX + clipW, clipY + clipH)
  clipGrad.addColorStop(0, '#999')
  clipGrad.addColorStop(0.4, '#ccc')
  clipGrad.addColorStop(0.7, '#888')
  clipGrad.addColorStop(1, '#555')
  roundRect(ctx, clipX, clipY, clipW, clipH, 8)
  ctx.fillStyle = clipGrad
  ctx.fill()

  // Clip hole (oval cutout)
  ctx.fillStyle = 'rgba(0,0,0,0.5)'
  ctx.beginPath()
  ctx.ellipse(centerX, clipY + clipH * 0.45, 10, 14, 0, 0, Math.PI * 2)
  ctx.fill()

  // Hole highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(centerX, clipY + clipH * 0.45, 10, 14, 0, 0, Math.PI * 2)
  ctx.stroke()

  // Card punch hole
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.beginPath()
  ctx.ellipse(centerX, cardTopY + 22, 14, 14, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

// ─── main compositor ─────────────────────────────────────────────────────────

export async function drawIdCard(
  croppedImageUrl: string,
  data: IdCardData,
  theme: CardTheme,
  options: IdCardOptions = {}
): Promise<HTMLCanvasElement> {
  const scale = options.scale || 1
  const showWatermark = options.showWatermark !== false
  
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W * scale
  canvas.height = CARD_H * scale
  const ctx = canvas.getContext('2d')!
  
  ctx.scale(scale, scale)

  const W = CARD_W
  const H = CARD_H

  // ══════════════════════════════════════════════════
  // 1. BACKGROUND
  // ══════════════════════════════════════════════════
  drawThemeBackground(ctx, W, H, theme)

  // Radial glow at center
  const bgGlow = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, W * 0.75)
  bgGlow.addColorStop(0, `${theme.primary}18`)
  bgGlow.addColorStop(1, 'transparent')
  ctx.fillStyle = bgGlow
  ctx.fillRect(0, 0, W, H)

  // Scan lines on bg for cyber/arctic
  if (theme.scanLines) {
    drawScanLines(ctx, W, H, 0.08)
  }

  // Background grid pattern
  ctx.strokeStyle = `${theme.primary}0c`
  ctx.lineWidth = 1
  for (let gx = 0; gx < W; gx += 60) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke()
  }
  for (let gy = 0; gy < H; gy += 60) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke()
  }

  // ══════════════════════════════════════════════════
  // 2. LANYARD CLIP
  // ══════════════════════════════════════════════════
  const CARD_X = 70
  const CARD_Y = 110
  const CARD_IW = W - CARD_X * 2      // 1060
  const CARD_IH = H - CARD_Y - 40    // 1350
  const CARD_RADIUS = 44

  drawLanyard(ctx, W / 2, CARD_Y)

  // ══════════════════════════════════════════════════
  // 3. CARD BODY (light rounded rectangle)
  // ══════════════════════════════════════════════════

  // Card drop shadow
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.7)'
  ctx.shadowBlur = 60
  ctx.shadowOffsetY = 20
  roundRect(ctx, CARD_X, CARD_Y, CARD_IW, CARD_IH, CARD_RADIUS)
  ctx.fillStyle = theme.cardBody
  ctx.fill()
  ctx.restore()

  // Card body fill (clean, no shadow)
  roundRect(ctx, CARD_X, CARD_Y, CARD_IW, CARD_IH, CARD_RADIUS)
  ctx.fillStyle = theme.cardBody
  ctx.fill()

  // Subtle card border
  ctx.strokeStyle = `${theme.primary}44`
  ctx.lineWidth = 2
  roundRect(ctx, CARD_X, CARD_Y, CARD_IW, CARD_IH, CARD_RADIUS)
  ctx.stroke()

  // ══════════════════════════════════════════════════
  // 4. CARD HEADER (inside card, top)
  // ══════════════════════════════════════════════════
  const HDR_TOP = CARD_Y + 28
  const HDR_H = 210
  const INNER_L = CARD_X + 28   // inner left margin
  const INNER_R = CARD_X + CARD_IW - 28  // inner right

  // --- Left logo box ---
  const LOGO_SIZE = 110
  roundRect(ctx, INNER_L, HDR_TOP, LOGO_SIZE, LOGO_SIZE, 10)
  ctx.fillStyle = theme.bg
  ctx.fill()

  // Logo border
  ctx.strokeStyle = `${theme.primary}55`
  ctx.lineWidth = 1.5
  roundRect(ctx, INNER_L, HDR_TOP, LOGO_SIZE, LOGO_SIZE, 10)
  ctx.stroke()

  // "2:47" in logo
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `900 36px 'Space Mono', monospace`
  ctx.fillStyle = theme.primary
  ctx.fillText('2:47', INNER_L + LOGO_SIZE / 2, HDR_TOP + 50)

  ctx.font = `700 18px 'Space Mono', monospace`
  ctx.fillStyle = theme.primary
  ctx.fillText('PM', INNER_L + LOGO_SIZE / 2, HDR_TOP + 72)

  // Divider in logo
  ctx.fillStyle = `${theme.primary}44`
  ctx.fillRect(INNER_L + 12, HDR_TOP + 80, LOGO_SIZE - 24, 1)

  ctx.font = `700 13px 'Space Mono', monospace`
  ctx.fillStyle = `${theme.cardBodyText}88`
  ctx.fillText('STUDIO', INNER_L + LOGO_SIZE / 2, HDR_TOP + 100)

  // --- Right accent box (star/badge) ---
  const ACC_SIZE = 110
  const ACC_X = INNER_R - ACC_SIZE
  roundRect(ctx, ACC_X, HDR_TOP, ACC_SIZE, ACC_SIZE, 10)
  ctx.fillStyle = theme.accent
  ctx.fill()

  // ✳ asterisk / snowflake symbol
  ctx.font = `900 58px serif`
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('✳', ACC_X + ACC_SIZE / 2, HDR_TOP + ACC_SIZE / 2 + 2)

  // --- Center header text ---
  const CTR_L = INNER_L + LOGO_SIZE + 20
  const CTR_W = ACC_X - CTR_L - 16
  const CTR_CX = CTR_L + CTR_W / 2

  // Org name: "2:47 PM STUDIO"
  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 20px 'Space Mono', monospace`
  ctx.fillStyle = `${theme.cardBodyText}60`
  ctx.textAlign = 'center'
  ctx.fillText('2:47 PM STUDIO', CTR_CX, HDR_TOP + 32)

  // Italic cursive line: "welcomes you to"
  ctx.font = `italic 700 28px 'Playfair Display', serif`
  // "welcomes you to"
  ctx.font = `italic 36px 'Playfair Display', serif`
  ctx.fillStyle = `${theme.cardBodyText}aa`
  ctx.fillText('welcomes you to', CTR_CX, HDR_TOP + 65)

  // "HACKER HOUSE" — large condensed headline
  const hhFontSize = CTR_W > 540 ? 76 : 60
  ctx.font = `900 ${hhFontSize}px 'Playfair Display', serif`
  ctx.fillStyle = theme.cardBodyText
  ctx.fillText('HACKER HOUSE', CTR_CX, HDR_TOP + 140, CTR_W)

  // "गोवा" in accent color (subtitle)
  ctx.font = `900 38px 'Playfair Display', serif`
  ctx.fillStyle = theme.accent
  ctx.fillText('गोवा · 2026', CTR_CX, HDR_TOP + 196)

  // ══════════════════════════════════════════════════
  // 5. DIVIDER LINE
  // ══════════════════════════════════════════════════
  const DIV_Y = CARD_Y + HDR_H + 28 + 28
  const GRAD_DIV = ctx.createLinearGradient(INNER_L, 0, INNER_R, 0)
  GRAD_DIV.addColorStop(0, 'transparent')
  GRAD_DIV.addColorStop(0.15, `${theme.primary}88`)
  GRAD_DIV.addColorStop(0.85, `${theme.primary}88`)
  GRAD_DIV.addColorStop(1, 'transparent')
  ctx.fillStyle = GRAD_DIV
  ctx.fillRect(INNER_L, DIV_Y, INNER_R - INNER_L, 2)

  // ══════════════════════════════════════════════════
  // 6. PHOTO + SIDEBAR SECTION
  // ══════════════════════════════════════════════════
  const SECTION_TOP = DIV_Y + 6
  const SIDEBAR_W = 180
  const SECTION_H = 640
  const SECTION_BOTTOM = SECTION_TOP + SECTION_H

  const PHOTO_X = INNER_L
  const PHOTO_W = CARD_IW - SIDEBAR_W - 56  // leave sidebar on right
  const PHOTO_Y = SECTION_TOP
  const PHOTO_H = SECTION_H

  const SIDEBAR_X = PHOTO_X + PHOTO_W + 8

  // --- Runtime type check & Photo Cover Drawing ---
  const cornerRadius = 32 // Match outer card border-radius style
  
  // Outer frame for the photo block
  ctx.save()
  roundRect(ctx, PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H, cornerRadius)
  ctx.fillStyle = `${theme.cardBodyText}08` // Subtle placeholder bg
  ctx.fill()
  ctx.restore()

  if (
    !croppedImageUrl || 
    typeof croppedImageUrl !== 'string' || 
    (!croppedImageUrl.startsWith('blob:') && !croppedImageUrl.startsWith('data:image/') && !croppedImageUrl.startsWith('http'))
  ) {
    // Elegant Placeholder state
    ctx.save()
    ctx.fillStyle = `${theme.accent}aa`
    ctx.font = '600 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('📸 Add your photo', PHOTO_X + PHOTO_W / 2, PHOTO_Y + PHOTO_H / 2)
    ctx.restore()
  } else {
    // --- Photo (object-fit: cover) ---
    try {
      const photo = await loadImage(croppedImageUrl)
      
      // Calculate cover dimensions
      const imgRatio = photo.width / photo.height
      const boxRatio = PHOTO_W / PHOTO_H
      
      let drawW = photo.width
      let drawH = photo.height
      let drawX = 0
      let drawY = 0
      
      if (imgRatio > boxRatio) {
        // Image is wider than box -> crop sides
        drawW = photo.height * boxRatio
        drawX = (photo.width - drawW) / 2
      } else {
        // Image is taller than box -> crop top/bottom
        drawH = photo.width / boxRatio
        drawY = (photo.height - drawH) / 2
      }

      ctx.save()
      roundRect(ctx, PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H, cornerRadius)
      ctx.clip()
      ctx.drawImage(photo, drawX, drawY, drawW, drawH, PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H)
      
      // Inner shadow / drop shadow effect over the photo
      ctx.shadowColor = 'rgba(0,0,0,0.4)'
      ctx.shadowBlur = 24
      ctx.strokeStyle = theme.primary
      ctx.lineWidth = 4
      roundRect(ctx, PHOTO_X - 10, PHOTO_Y - 10, PHOTO_W + 20, PHOTO_H + 20, cornerRadius)
      ctx.stroke()
      ctx.restore()
    } catch (e) {
      console.error("Failed to load photo into canvas", e)
    }
  }

  // Accent colored border around the photo container
  ctx.save()
  ctx.strokeStyle = theme.primary
  ctx.lineWidth = 4
  roundRect(ctx, PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H, cornerRadius)
  ctx.stroke()
  ctx.restore()

  // --- Right sidebar strip ---
  ctx.save()
  const sbGrad = ctx.createLinearGradient(SIDEBAR_X, SECTION_TOP, SIDEBAR_X + SIDEBAR_W, SECTION_BOTTOM)
  sbGrad.addColorStop(0, theme.primary)
  sbGrad.addColorStop(0.5, theme.accent)
  sbGrad.addColorStop(1, theme.primary)
  
  roundRect(ctx, SIDEBAR_X, SECTION_TOP, SIDEBAR_W, SECTION_H, cornerRadius)
  ctx.fillStyle = sbGrad
  ctx.fill()
  
  // Subtle texture overlay on sidebar
  ctx.fillStyle = 'rgba(0,0,0,0.1)'
  ctx.fill()
  ctx.restore()

  // Rotated "HACKER HOUSE" text on sidebar (reads bottom → top)
  ctx.save()
  ctx.translate(SIDEBAR_X + SIDEBAR_W / 2, SECTION_TOP + SECTION_H / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 54px 'Playfair Display', serif`
  
  // Hard shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)'
  ctx.fillText('HACKER HOUSE', 2, 3)
  ctx.fillStyle = theme.sidebarText === '#FFFFFF' ? 'rgba(255,255,255,0.95)' : theme.sidebarText
  ctx.fillText('HACKER HOUSE', 0, 0)
  ctx.restore()

  // गोवा badge on photo (top-right corner), slightly inset with white outline for legibility
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.3)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 4
  // Draw white outline first
  ctx.beginPath()
  ctx.arc(PHOTO_X + PHOTO_W - 52, PHOTO_Y + 52, 44, 0, Math.PI * 2)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()
  drawGoaBadge(ctx, PHOTO_X + PHOTO_W - 52, PHOTO_Y + 52, 40, -6, theme.badgeBg)
  ctx.restore()

  // ══════════════════════════════════════════════════
  // 7. NAME SECTION (dark pill)
  // ══════════════════════════════════════════════════
  const NAME_TOP = SECTION_BOTTOM + 24
  const NAME_H = 220 // Increased slightly to fit role
  const NAME_X = INNER_L
  const NAME_W = CARD_IW - 56

  // Dark pill shadow
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.4)'
  ctx.shadowBlur = 20
  ctx.shadowOffsetY = 6
  roundRect(ctx, NAME_X, NAME_TOP, NAME_W, NAME_H, 20)
  ctx.fillStyle = theme.nameBg
  ctx.fill()
  ctx.restore()

  // Dark pill body
  roundRect(ctx, NAME_X, NAME_TOP, NAME_W, NAME_H, 20)
  ctx.fillStyle = theme.nameBg
  ctx.fill()

  // Inner gradient overlay on pill
  const namePillGrad = ctx.createLinearGradient(NAME_X, NAME_TOP, NAME_X, NAME_TOP + NAME_H)
  namePillGrad.addColorStop(0, 'rgba(255,255,255,0.06)')
  namePillGrad.addColorStop(0.5, 'transparent')
  namePillGrad.addColorStop(1, 'rgba(0,0,0,0.2)')
  roundRect(ctx, NAME_X, NAME_TOP, NAME_W, NAME_H, 20)
  ctx.fillStyle = namePillGrad
  ctx.fill()

  // Pill border
  ctx.strokeStyle = `${theme.primary}55`
  ctx.lineWidth = 1.5
  roundRect(ctx, NAME_X, NAME_TOP, NAME_W, NAME_H, 20)
  ctx.stroke()

  // Name text
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  // Measure and auto-size name
  let nameFontSize = 90
  ctx.font = `900 ${nameFontSize}px 'Space Mono', monospace`
  while (ctx.measureText(data.name.toUpperCase()).width > NAME_W - 60 && nameFontSize > 40) {
    nameFontSize -= 2
    ctx.font = `900 ${nameFontSize}px 'Space Mono', monospace`
  }

  // Name shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  ctx.fillText(data.name.toUpperCase(), W / 2 + 2, NAME_TOP + 106 + 2, NAME_W - 60)
  // Name
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(data.name.toUpperCase(), W / 2, NAME_TOP + 106, NAME_W - 60)

  // Subtitle / Role field (builderTitle or stackRole)
  const finalRoleText = data.builderTitle || data.stackRole || 'Hacker'
  ctx.font = `600 24px 'Space Mono', monospace`
  ctx.fillStyle = `${theme.nameText}99` // Muted subtitle color
  ctx.fillText(finalRoleText.toUpperCase(), W / 2, NAME_TOP + NAME_H - 45)

  // ══════════════════════════════════════════════════
  // 8. FOOTER BARCODE & QR
  // ══════════════════════════════════════════════════
  const BAR_TOP = NAME_TOP + NAME_H + 20
  const BAR_H = 60
  const QR_SIZE = 80
  const BAR_W = options.qrCodeUrl ? NAME_W - 80 - QR_SIZE - 24 : NAME_W - 80
  const BAR_X = INNER_L + 40

  ctx.fillStyle = theme.cardBodyText
  ctx.globalAlpha = 0.85
  drawBarcode(ctx, BAR_X, BAR_TOP, BAR_W, BAR_H, data.name)
  ctx.globalAlpha = 1

  if (options.qrCodeUrl) {
    const qrImg = await loadImage(options.qrCodeUrl)
    const qrX = BAR_X + BAR_W + 24
    const qrY = BAR_TOP - (QR_SIZE - BAR_H) / 2
    
    // Draw white background + border
    ctx.fillStyle = '#FFFFFF'
    roundRect(ctx, qrX - 4, qrY - 4, QR_SIZE + 8, QR_SIZE + 8, 4)
    ctx.fill()
    ctx.strokeStyle = `${theme.primary}55`
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.drawImage(qrImg, qrX, qrY, QR_SIZE, QR_SIZE)
  }

  if (showWatermark) {
    // URL / hashtag below barcode
    ctx.font = `400 18px 'Space Mono', monospace`
    ctx.fillStyle = `${theme.cardBodyText}55`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('#FrameInGoa  ·  hackerhousegoa.com', W / 2, BAR_TOP + BAR_H + 26)

    // 2:47 PM STUDIO wordmark bottom-right
    ctx.font = `700 13px 'Space Mono', monospace`
    ctx.fillStyle = `${theme.cardBodyText}44`
    ctx.textAlign = 'right'
    ctx.fillText('2:47 PM STUDIO', INNER_R, BAR_TOP + BAR_H + 26)
  }

  // ══════════════════════════════════════════════════
  // 9. BUILDER TITLE (small, above name section)
  // ══════════════════════════════════════════════════
  ctx.font = `italic 700 20px 'Space Mono', monospace`
  ctx.fillStyle = `${theme.cardBodyText}55`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  const btText = data.builderTitle.length > 55 ? data.builderTitle.slice(0, 52) + '…' : data.builderTitle
  ctx.fillText(btText, W / 2, NAME_TOP - 10, NAME_W - 40)

  return canvas
}
