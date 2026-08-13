/**
 * HEIC detection and client-side conversion using heic2any
 */

/** Detect HEIC by file extension or magic bytes */
export function isHeicFile(file: File): boolean {
  const name = file.name.toLowerCase()
  if (name.endsWith('.heic') || name.endsWith('.heif')) return true

  // Could also check MIME type
  if (file.type === 'image/heic' || file.type === 'image/heif') return true

  return false
}

/** Convert HEIC/HEIF file to a JPEG Blob using heic2any */
export async function convertHeicToJpeg(file: File): Promise<Blob> {
  const heic2any = (await import('heic2any')).default
  const result = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.92,
  })
  // heic2any returns Blob | Blob[]
  return Array.isArray(result) ? result[0] : result
}

/** Accept jpg, png, heic — returns a Blob URL (JPEG for HEIC, original for others) */
export async function processImageFile(
  file: File,
  onConverting?: (converting: boolean) => void
): Promise<{ blobUrl: string; mimeType: string }> {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/heif']
  const validExts = ['.jpg', '.jpeg', '.png', '.heic', '.heif']
  const ext = '.' + file.name.split('.').pop()?.toLowerCase()

  if (!validTypes.includes(file.type) && !validExts.includes(ext)) {
    throw new Error('Unsupported file type. Please upload a JPG, PNG, or HEIC image.')
  }

  if (file.size > 60 * 1024 * 1024) {
    throw new Error('File is too large (max 60MB). Please try a smaller image.')
  }

  if (isHeicFile(file)) {
    onConverting?.(true)
    try {
      const jpeg = await convertHeicToJpeg(file)
      onConverting?.(false)
      return {
        blobUrl: URL.createObjectURL(jpeg),
        mimeType: 'image/jpeg',
      }
    } catch {
      onConverting?.(false)
      throw new Error('Failed to convert HEIC image. Please try a JPG or PNG.')
    }
  }

  return {
    blobUrl: URL.createObjectURL(file),
    mimeType: file.type,
  }
}
