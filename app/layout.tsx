import type { Metadata } from 'next'
import { Playfair_Display, Space_Mono } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['400', '700', '900'],
  style: ['normal', 'italic'],
  display: 'swap',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-space-mono',
  weight: ['400', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'HH Goa 2026 Card Generator | 2:47 PM Studio',
  description: 'Generate your personalized Hacker House Goa 2026 PFP frame or ID card. See you in Goa, 28–31 Oct 2026. #FrameInGoa',
  openGraph: {
    title: 'HH Goa 2026 Card Generator',
    description: 'Generate your personalized Hacker House Goa 2026 PFP frame or ID card.',
    type: 'website',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HH Goa 2026 Card Generator',
    description: 'Generate your personalized Hacker House Goa 2026 PFP frame or ID card. #FrameInGoa',
  },
  keywords: ['Hacker House', 'Goa 2026', 'HH Goa', 'Frame Generator', '2:47 PM Studio', 'FrameInGoa'],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${spaceMono.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
