import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
// POST /api/share
// Accepts: multipart/form-data with a 'file' field (PNG)
// Returns: { id: string, url: string }
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 413 })
    }

    // Generate a unique ID for this share
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')

    const filename = `hh-goa-2026/${id}.png`

    // Check if BLOB_READ_WRITE_TOKEN is configured
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      // Dev fallback: just return a fake URL
      return NextResponse.json({
        id,
        url: `${request.nextUrl.origin}/share/${id}`,
        devMode: true,
      })
    }

    const blob = await put(filename, file, {
      access: 'public',
      contentType: 'image/png',
    })

    return NextResponse.json({
      id,
      url: `${request.nextUrl.origin}/share/${id}`,
      blobUrl: blob.url,
    })
  } catch (error) {
    console.error('Share upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    )
  }
}
