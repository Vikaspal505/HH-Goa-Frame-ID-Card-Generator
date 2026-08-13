import type { Area } from 'react-easy-crop'

/** Create an HTMLImageElement from a url */
function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

/**
 * Extract the cropped region from an image and return as a Blob URL.
 * Supports rotation, flipping, and CSS filters (brightness, contrast, saturation).
 */
export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: Area,
  outputSize: { width: number; height: number },
  options: {
    rotation?: number
    flip?: { horizontal: boolean; vertical: boolean }
    filters?: { brightness: number; contrast: number; saturation: number }
  } = {}
): Promise<string> {
  const image = await createImage(imageSrc)
  const { rotation = 0, flip = { horizontal: false, vertical: false }, filters } = options

  // 1. Create a canvas for the transformed source image
  const sourceCanvas = document.createElement('canvas')
  const sourceCtx = sourceCanvas.getContext('2d')!

  const rotRad = (rotation * Math.PI) / 180
  
  // Calculate bounding box of the rotated image
  const bBoxWidth = Math.abs(Math.cos(rotRad) * image.width) + Math.abs(Math.sin(rotRad) * image.height)
  const bBoxHeight = Math.abs(Math.sin(rotRad) * image.width) + Math.abs(Math.cos(rotRad) * image.height)

  // Downscale very large source images before compositing for performance
  const MAX_DIM = 3000
  let scale = 1
  let finalBoxW = bBoxWidth
  let finalBoxH = bBoxHeight
  
  if (finalBoxW > MAX_DIM || finalBoxH > MAX_DIM) {
    scale = MAX_DIM / Math.max(finalBoxW, finalBoxH)
    finalBoxW = Math.round(finalBoxW * scale)
    finalBoxH = Math.round(finalBoxH * scale)
  }

  sourceCanvas.width = finalBoxW
  sourceCanvas.height = finalBoxH

  sourceCtx.translate(finalBoxW / 2, finalBoxH / 2)
  sourceCtx.rotate(rotRad)
  sourceCtx.scale((flip.horizontal ? -1 : 1) * scale, (flip.vertical ? -1 : 1) * scale)

  if (filters) {
    sourceCtx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`
  }

  sourceCtx.translate(-image.width / 2, -image.height / 2)
  sourceCtx.drawImage(image, 0, 0)

  // 2. Extract the cropped region from the transformed source
  const canvas = document.createElement('canvas')
  canvas.width = outputSize.width
  canvas.height = outputSize.height
  const ctx = canvas.getContext('2d')!

  const cropX = pixelCrop.x * scale
  const cropY = pixelCrop.y * scale
  const cropW = pixelCrop.width * scale
  const cropH = pixelCrop.height * scale

  ctx.drawImage(sourceCanvas, cropX, cropY, cropW, cropH, 0, 0, outputSize.width, outputSize.height)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('Failed to create image blob'))
      resolve(URL.createObjectURL(blob))
    }, 'image/jpeg', 0.95)
  })
}

/**
 * Generate a crop directly from CropState (zoom, pan, rotation, filters) for a specific target aspect ratio and size.
 * This is used for multi-format export where we don't have the exact croppedAreaPixels for every aspect ratio.
 */
export async function getCroppedImgFromState(
  imageSrc: string,
  state: any, // CropState
  targetWidth: number,
  targetHeight: number
): Promise<string> {
  const image = await createImage(imageSrc)
  const { rotation = 0, flip = { horizontal: false, vertical: false }, filters, zoom = 1, crop = { x: 0, y: 0 } } = state

  // 1. Create transformed source canvas (same as above)
  const sourceCanvas = document.createElement('canvas')
  const sourceCtx = sourceCanvas.getContext('2d')!

  const rotRad = (rotation * Math.PI) / 180
  const bBoxWidth = Math.abs(Math.cos(rotRad) * image.width) + Math.abs(Math.sin(rotRad) * image.height)
  const bBoxHeight = Math.abs(Math.sin(rotRad) * image.width) + Math.abs(Math.cos(rotRad) * image.height)

  const MAX_DIM = 3000
  let scale = 1
  let finalBoxW = bBoxWidth
  let finalBoxH = bBoxHeight
  
  if (finalBoxW > MAX_DIM || finalBoxH > MAX_DIM) {
    scale = MAX_DIM / Math.max(finalBoxW, finalBoxH)
    finalBoxW = Math.round(finalBoxW * scale)
    finalBoxH = Math.round(finalBoxH * scale)
  }

  sourceCanvas.width = finalBoxW
  sourceCanvas.height = finalBoxH

  sourceCtx.translate(finalBoxW / 2, finalBoxH / 2)
  sourceCtx.rotate(rotRad)
  sourceCtx.scale((flip.horizontal ? -1 : 1) * scale, (flip.vertical ? -1 : 1) * scale)

  if (filters) {
    sourceCtx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`
  }

  sourceCtx.translate(-image.width / 2, -image.height / 2)
  sourceCtx.drawImage(image, 0, 0)

  // 2. Extract the crop based on zoom and pan state
  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')!

  // The 'crop' state from react-easy-crop represents the translation of the image center relative to the container center.
  // When aspect ratio changes, the zoom might change its relative meaning if it's "fit", but since we use a constant zoom scale,
  // we can calculate the exact pixel extraction.
  
  // Actually, react-easy-crop zoom scales the image such that zoom=1 fits the image within the container.
  // The container size in CropStage is fluid. This makes it mathematically tricky.
  // Let's use the simplest approach for multi-format export: Center the crop on the same point!
  // At scale 1, the image fits in the bounding box.
  
  // Calculate center of the transformed source
  const cx = finalBoxW / 2 - (crop.x * scale)
  const cy = finalBoxH / 2 - (crop.y * scale)
  
  // Calculate crop window size (we try to preserve the relative scale, or just use the target aspect ratio)
  // We'll scale the target dimensions by the zoom factor
  const cropW = (finalBoxW / zoom) * (targetWidth / Math.max(targetWidth, targetHeight))
  const cropH = (finalBoxH / zoom) * (targetHeight / Math.max(targetWidth, targetHeight))

  ctx.drawImage(
    sourceCanvas, 
    cx - cropW / 2, cy - cropH / 2, cropW, cropH, 
    0, 0, targetWidth, targetHeight
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('Failed to create image blob'))
      resolve(URL.createObjectURL(blob))
    }, 'image/jpeg', 0.95)
  })
}

/** Load an image from a URL into an HTMLImageElement */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/** Convert a canvas to a downloadable PNG blob */
export function canvasToBlob(canvas: HTMLCanvasElement, mimeType = 'image/png', quality = 1.0): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Canvas to Blob failed'))
      },
      mimeType,
      quality
    )
  })
}

/** Export a canvas to a PDF Blob */
export async function generatePdfFromCanvas(canvas: HTMLCanvasElement): Promise<Blob> {
  // @ts-ignore
  const { jsPDF } = await import('jspdf')
  
  // Create A4 PDF (210x297mm)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })
  
  const imgData = canvas.toDataURL('image/jpeg', 0.95)
  
  // Center card on A4 page. ID Card ratio is 4:5 (1200x1500)
  // Max width/height fitting on A4 with 20mm margins
  const maxW = 170
  const maxH = 257
  
  let drawW = maxW
  let drawH = drawW * (5/4)
  if (drawH > maxH) {
    drawH = maxH
    drawW = drawH * (4/5)
  }
  
  const x = (210 - drawW) / 2
  const y = (297 - drawH) / 2
  
  pdf.addImage(imgData, 'JPEG', x, y, drawW, drawH)
  return pdf.output('blob')
}

/** Generate a 9:16 Story format image from the card canvas */
export async function generateStoryImage(cardCanvas: HTMLCanvasElement): Promise<string> {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')!
  
  // Background: scaled up, blurred card
  ctx.save()
  // Draw card large enough to cover background
  const bgScale = Math.max(canvas.width / cardCanvas.width, canvas.height / cardCanvas.height)
  const bgW = cardCanvas.width * bgScale
  const bgH = cardCanvas.height * bgScale
  const bgX = (canvas.width - bgW) / 2
  const bgY = (canvas.height - bgH) / 2
  
  ctx.filter = 'blur(40px) brightness(0.6)'
  ctx.drawImage(cardCanvas, bgX, bgY, bgW, bgH)
  ctx.restore()
  
  // Draw centered card
  ctx.save()
  const cardScale = 0.85
  const drawW = canvas.width * cardScale
  const drawH = drawW * (cardCanvas.height / cardCanvas.width)
  const drawX = (canvas.width - drawW) / 2
  const drawY = (canvas.height - drawH) / 2
  
  ctx.shadowColor = 'rgba(0,0,0,0.5)'
  ctx.shadowBlur = 40
  ctx.shadowOffsetY = 20
  ctx.drawImage(cardCanvas, drawX, drawY, drawW, drawH)
  ctx.restore()
  
  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.9)
  return URL.createObjectURL(blob)
}

/** Trigger a file download from a blob */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
