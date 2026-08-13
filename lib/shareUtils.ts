import { canvasToBlob } from './imageUtils'

const TWEET_BASE_TEXT_PFP = "I just built my HH Goa 2026 pass 🌴 See you in Goa, 28–31 Oct #FrameInGoa"
const TWEET_BASE_TEXT_CARD = "I just built my HH Goa 2026 ID card 🌴 See you in Goa, 28–31 Oct #FrameInGoa"

export function getTweetText(format: 'pfp' | 'card'): string {
  return format === 'pfp' ? TWEET_BASE_TEXT_PFP : TWEET_BASE_TEXT_CARD
}

/** Try Web Share API with file attachment (mobile) */
export async function shareViaNativeShare(
  canvas: HTMLCanvasElement,
  format: 'pfp' | 'card'
): Promise<boolean> {
  try {
    const blob = await canvasToBlob(canvas)
    const filename = format === 'pfp' ? 'hh-goa-2026-frame.png' : 'hh-goa-2026-id-card.png'
    const file = new File([blob], filename, { type: 'image/png' })

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        text: getTweetText(format),
        files: [file],
      })
      return true
    }
    return false
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') return true
    return false
  }
}

/** Upload PNG to blob store via API route, get back a share ID */
export async function uploadForShareLink(
  canvas: HTMLCanvasElement
): Promise<{ id: string; url: string }> {
  const blob = await canvasToBlob(canvas)
  const formData = new FormData()
  formData.append('file', blob, 'card.png')

  const res = await fetch('/api/share', {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    throw new Error('Failed to upload image for sharing')
  }

  return res.json()
}

/** Open Twitter intent URL with pre-filled text and share URL */
export function openTwitterIntent(shareUrl: string, format: 'pfp' | 'card') {
  const text = getTweetText(format)
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`
  window.open(twitterUrl, '_blank', 'noopener,noreferrer')
}
