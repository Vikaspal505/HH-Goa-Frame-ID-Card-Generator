import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

interface SharePageProps {
  params: { id: string }
}

// Attempt to find the blob URL for this share ID
async function getBlobUrl(id: string, origin: string): Promise<string | null> {
  try {
    // In production with Vercel Blob configured, we'd look up the blob
    // For now, construct the expected blob URL pattern
    const blobBase = process.env.BLOB_BASE_URL
    if (blobBase) {
      return `${blobBase}/hh-goa-2026/${id}.png`
    }
    return null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || 'https://hh-goa-2026.vercel.app'
  const imageUrl = await getBlobUrl(params.id, origin) || `${origin}/og-default.png`

  return {
    title: 'HH Goa 2026 — My Card | 2:47 PM Studio',
    description: 'See you in Goa, 28–31 Oct 2026! #FrameInGoa #HackerHouse',
    openGraph: {
      title: 'HH Goa 2026 — My Card',
      description: 'See you in Goa, 28–31 Oct 2026! #FrameInGoa',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 1200,
          alt: 'HH Goa 2026 Card',
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'HH Goa 2026 — My Card',
      description: 'See you in Goa, 28–31 Oct 2026! #FrameInGoa',
      images: [imageUrl],
    },
  }
}

export default async function SharePage({ params }: SharePageProps) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || 'https://hh-goa-2026.vercel.app'
  const imageUrl = await getBlobUrl(params.id, origin)

  const tweetText = "I just built my HH Goa 2026 card 🌴 See you in Goa, 28–31 Oct #FrameInGoa"
  const shareUrl = `${origin}/share/${params.id}`
  const twitterIntent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(shareUrl)}`

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>HH Goa 2026 — My Card</title>
        {imageUrl && (
          <>
            <meta property="og:image" content={imageUrl} />
            <meta name="twitter:image" content={imageUrl} />
            <meta name="twitter:card" content="summary_large_image" />
          </>
        )}
        <meta httpEquiv="refresh" content={`2;url=${twitterIntent}`} />
        <style>{`
          body {
            margin: 0;
            background: #164A2E;
            color: #F5C518;
            font-family: monospace;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100dvh;
            flex-direction: column;
            gap: 16px;
          }
          h1 { font-size: 24px; text-shadow: 2px 2px 0 #000; }
          p { opacity: 0.6; font-size: 14px; }
          a { color: #E8198B; }
        `}</style>
      </head>
      <body>
        <h1>HACKER HOUSE गोवा 2026</h1>
        <p>Redirecting to Twitter/X to share your card...</p>
        <p>
          <a href={twitterIntent}>Click here if not redirected automatically</a>
        </p>
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="HH Goa 2026 Card" style={{ maxWidth: '300px', border: '3px solid #F5C518' }} />
        )}
      </body>
    </html>
  )
}
