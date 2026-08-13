'use client'

import { useState, useRef, useEffect } from 'react'
import { canvasToBlob, generatePdfFromCanvas, generateStoryImage } from '@/lib/imageUtils'
import { shareViaNativeShare, uploadForShareLink, openTwitterIntent } from '@/lib/shareUtils'

type Format = 'pfp' | 'card'

interface ResultScreenProps {
  canvas: HTMLCanvasElement
  format: Format
  onStartOver: () => void
  generateCard?: (options?: { scale?: number, showWatermark?: boolean }) => Promise<HTMLCanvasElement | null>
  onJumpToStep?: (step: 'crop' | 'form' | 'theme') => void
}

export default function ResultScreen({ canvas, format, onStartOver, generateCard, onJumpToStep }: ResultScreenProps) {
  const [sharing, setSharing] = useState(false)
  const [shareError, setShareError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [dataUrl, setDataUrl] = useState(canvas.toDataURL('image/png'))
  
  // New features state
  const [showWatermark, setShowWatermark] = useState(true)
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [showConfetti, setShowConfetti] = useState(true)
  const [isEditHovered, setIsEditHovered] = useState(false)
  const [isEditMenuOpen, setIsEditMenuOpen] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)

  // Auto-dismiss confetti
  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 2500)
    return () => clearTimeout(timer)
  }, [])

  const triggerToast = (msg: string) => {
    setToastMessage(msg)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 2000)
  }

  // Handle watermark toggle re-generation
  const handleWatermarkToggle = async () => {
    if (!generateCard) return
    setIsRegenerating(true)
    const newWatermarkState = !showWatermark
    setShowWatermark(newWatermarkState)
    const newCanvas = await generateCard({ showWatermark: newWatermarkState })
    if (newCanvas) {
      setDataUrl(newCanvas.toDataURL('image/png'))
    }
    setIsRegenerating(false)
  }

  const handleDownload = async (type: 'png' | 'jpg' | 'pdf', highRes = false) => {
    setIsDownloadMenuOpen(false)
    setDownloading(true)
    try {
      let exportCanvas = canvas
      
      // If high-res, regenerate
      if (highRes && generateCard) {
        const hrCanvas = await generateCard({ scale: 2, showWatermark })
        if (hrCanvas) exportCanvas = hrCanvas
      } else if (showWatermark !== true && generateCard) {
        // If current canvas doesn't match watermark state (should not happen if dataUrl matches, but just in case)
        const currentCanvas = await generateCard({ showWatermark })
        if (currentCanvas) exportCanvas = currentCanvas
      }

      const filenameBase = format === 'pfp' ? 'hh-goa-2026-frame' : 'hh-goa-2026-id-card'
      const suffix = highRes ? '-highres' : ''
      
      if (type === 'pdf') {
        const blob = await generatePdfFromCanvas(exportCanvas)
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${filenameBase}${suffix}.pdf`
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      } else {
        const mimeType = type === 'jpg' ? 'image/jpeg' : 'image/png'
        const blob = await canvasToBlob(exportCanvas, mimeType, type === 'jpg' ? 0.95 : 1.0)
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${filenameBase}${suffix}.${type}`
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
      triggerToast('Saved to Downloads ✓')
    } catch {
      setShareError('Download failed. Try right-clicking the image.')
    } finally {
      setDownloading(false)
    }
  }

  const handleShare = async (platform: 'x' | 'ig' | 'wa' | 'in' | 'link') => {
    setSharing(true)
    setShareError(null)
    
    try {
      if (platform === 'ig' || platform === 'wa') {
        // Generate 9:16 story
        let storyCanvas = canvas
        if (generateCard) {
          const fresh = await generateCard({ showWatermark })
          if (fresh) storyCanvas = fresh
        }
        const storyBlobUrl = await generateStoryImage(storyCanvas)
        const a = document.createElement('a')
        a.href = storyBlobUrl
        a.download = 'hh-goa-story.jpg'
        a.click()
        triggerToast('Story image saved! ✓')
        setTimeout(() => URL.revokeObjectURL(storyBlobUrl), 1000)
        setSharing(false)
        return
      }

      if (platform === 'link') {
        // Try native Web Share first (mobile)
        const shared = await shareViaNativeShare(canvas, format)
        if (shared) {
          setSharing(false)
          return
        }
        
        // Desktop fallback: upload & copy
        const { id } = await uploadForShareLink(canvas)
        const origin = window.location.hostname === 'localhost' ? 'https://hackerhousegoa.com' : window.location.origin
        const shareUrl = `${origin}/share/${id}`
        await navigator.clipboard.writeText(shareUrl)
        triggerToast('Link copied! ✓')
        setSharing(false)
        return
      }

      if (platform === 'x') {
        // Desktop fallback: upload & Twitter intent
        try {
          const { id } = await uploadForShareLink(canvas)
          const origin = window.location.hostname === 'localhost' ? 'https://hackerhousegoa.com' : window.location.origin
          const shareUrl = `${origin}/share/${id}`
          openTwitterIntent(shareUrl, format)
        } catch {
          // If upload fails, just open Twitter intent without URL
          const text = format === 'pfp'
            ? "I just built my HH Goa 2026 pass 🌴 See you in Goa, 28–31 Oct #FrameInGoa"
            : "I just built my HH Goa 2026 ID card 🌴 See you in Goa, 28–31 Oct #FrameInGoa"
          window.open(
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
            '_blank',
            'noopener,noreferrer'
          )
        }
      }
      
      if (platform === 'in') {
        try {
          const { id } = await uploadForShareLink(canvas)
          const origin = window.location.hostname === 'localhost' ? 'https://hackerhousegoa.com' : window.location.origin
          const shareUrl = `${origin}/share/${id}`
          window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer')
        } catch {
           triggerToast('Failed to upload for LinkedIn')
        }
      }
      
    } catch {
      setShareError('Share failed. Please try downloading instead.')
    } finally {
      setSharing(false)
    }
  }

  const isPortrait = format === 'card'

  return (
    <main
      className="min-h-dvh flex flex-col relative overflow-hidden"
      style={{
        backgroundColor: '#060f0a',
        backgroundImage: 'url(/bg-goa.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: 'radial-gradient(ellipse at 50% 50%, rgba(10,30,20,0.7) 0%, rgba(6,15,10,0.95) 100%)',
        backdropFilter: 'blur(10px)',
      }} />

      {/* Toast Notification */}
      <div style={{
        position: 'fixed', top: showToast ? '24px' : '-100px', left: '50%', transform: 'translateX(-50%)',
        background: '#c8f010', color: '#000', padding: '10px 20px', borderRadius: '30px',
        fontFamily: 'var(--font-space-mono), monospace', fontSize: '13px', fontWeight: 700,
        boxShadow: '0 4px 20px rgba(200,240,16,0.4)', zIndex: 100, transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      }}>
        {toastMessage}
      </div>

      <div className="relative z-10 flex flex-col h-full w-full max-w-5xl mx-auto border-l border-r border-[#c8f01022] shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-[#060f0a99]">
      
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: '1px solid rgba(200,240,16,0.15)', background: 'rgba(0,0,0,0.4)' }}
      >
        <button
          onClick={onStartOver}
          style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '11px', fontWeight: 700,
            color: '#c8f010',
            background: 'rgba(200,240,16,0.1)',
            border: '1px solid rgba(200,240,16,0.2)',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: '8px 16px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(200,240,16,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(200,240,16,0.1)'}
        >
          ← START OVER
        </button>
        <span
          style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '13px', fontWeight: 700,
            color: '#fff',
            letterSpacing: '0.15em',
            textShadow: '0 0 10px rgba(255,255,255,0.4)',
          }}
        >
          YOUR CARD IS READY
        </span>
        <div style={{ width: '80px' }} />
      </div>

      {/* Image result */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 16px',
          background: 'transparent',
          position: 'relative',
        }}
      >
        <div 
          style={{ position: 'relative', display: 'inline-block' }}
          onMouseEnter={() => setIsEditHovered(true)}
          onMouseLeave={() => {
            setIsEditHovered(false)
            setIsEditMenuOpen(false)
          }}
        >
          {/* Confetti Micro-animation (CSS-only faux glow burst) */}
          {showConfetti && (
            <div style={{
              position: 'absolute', inset: '-10px',
              borderRadius: format === 'pfp' ? '50%' : '12px',
              border: '2px solid #c8f010',
              animation: 'pulseGlow 2s ease-out forwards',
              pointerEvents: 'none',
              zIndex: 0,
            }} />
          )}
          
          <img
            src={dataUrl}
            alt="Your HH Goa 2026 card"
            style={{
              maxWidth: '100%',
              maxHeight: isPortrait ? '55dvh' : '65dvh',
              objectFit: 'contain',
              borderRadius: format === 'pfp' ? '50%' : '8px',
              boxShadow: '0 0 30px rgba(200,240,16,0.3), 0 20px 40px rgba(0,0,0,0.6)',
              display: 'block',
              position: 'relative',
              zIndex: 1,
              opacity: isRegenerating ? 0.5 : 1,
              transition: 'opacity 0.2s',
            }}
          />
          
          {/* Edit in Place Overlay */}
          <div style={{
            position: 'absolute', top: '16px', right: '16px', zIndex: 2,
            opacity: isEditHovered || isEditMenuOpen ? 1 : 0, transition: 'opacity 0.2s',
          }}>
            <button
              onClick={() => setIsEditMenuOpen(!isEditMenuOpen)}
              style={{
                background: '#c8f010', color: '#000', border: 'none', borderRadius: '4px',
                padding: '6px 12px', fontFamily: 'var(--font-space-mono), monospace',
                fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
              }}
            >
              ✎ EDIT
            </button>
            
            {isEditMenuOpen && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: '8px',
                background: 'rgba(10,15,12,0.95)', backdropFilter: 'blur(10px)',
                border: '1px solid rgba(200,240,16,0.3)', borderRadius: '6px',
                padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px',
                minWidth: '120px',
              }}>
                <button onClick={() => onJumpToStep?.('crop')} className="edit-btn">✂️ Crop Photo</button>
                {format === 'card' && <button onClick={() => onJumpToStep?.('form')} className="edit-btn">📝 Details</button>}
                <button onClick={() => onJumpToStep?.('theme')} className="edit-btn">🎨 Theme</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div
        style={{
          background: 'rgba(0,0,0,0.5)',
          borderTop: '1px solid rgba(200,240,16,0.1)',
          padding: '24px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          maxWidth: '600px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p
            style={{
              fontFamily: 'var(--font-space-mono), monospace',
              fontSize: '11px',
              color: '#c8f010',
              letterSpacing: '0.1em',
              margin: 0,
            }}
          >
            ✓ GENERATED · {format === 'pfp' ? '1000×1000px' : '1200×1500px'}
          </p>
          
          <label style={{
            display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
            fontFamily: 'var(--font-space-mono), monospace', fontSize: '10px', color: 'rgba(255,255,255,0.5)'
          }}>
            <input 
              type="checkbox" 
              checked={showWatermark}
              onChange={handleWatermarkToggle}
              style={{ accentColor: '#E8198B' }}
            />
            Include Watermark
          </label>
        </div>

        {shareError && (
          <div
            style={{
              padding: '10px',
              background: 'rgba(232,25,139,0.1)',
              border: '1px solid #E8198B',
              color: '#E8198B',
              fontSize: '12px',
              fontFamily: 'var(--font-space-mono), monospace',
              textAlign: 'center',
              borderRadius: '4px',
            }}
          >
            {shareError}
          </div>
        )}

        {/* Primary Download Dropdown */}
        <div style={{ position: 'relative', display: 'flex' }}>
          <button
            onClick={() => handleDownload('png')}
            disabled={downloading}
            style={{
              flex: 1, padding: '14px', background: '#c8f010', color: '#000',
              border: 'none', borderRadius: '4px 0 0 4px', fontSize: '13px', fontWeight: 700,
              fontFamily: 'var(--font-space-mono), monospace', letterSpacing: '0.08em',
              cursor: downloading ? 'not-allowed' : 'pointer',
              boxShadow: '0 0 20px rgba(200,240,16,0.3)', transition: 'transform 0.1s',
            }}
          >
            {downloading ? 'SAVING...' : '↓ DOWNLOAD PNG'}
          </button>
          <button
            onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
            style={{
              padding: '14px 16px', background: '#b4d80e', color: '#000',
              border: 'none', borderRadius: '0 4px 4px 0', borderLeft: '1px solid rgba(0,0,0,0.1)',
              cursor: 'pointer',
            }}
          >
            ▼
          </button>
          
          {isDownloadMenuOpen && (
            <div style={{
              position: 'absolute', bottom: '100%', right: 0, marginBottom: '8px',
              background: '#0a100d', border: '1px solid #c8f010', borderRadius: '6px',
              padding: '8px', minWidth: '220px', zIndex: 10,
              boxShadow: '0 -4px 20px rgba(0,0,0,0.5)',
            }}>
              <div style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '9px', color: 'rgba(255,255,255,0.4)', padding: '4px 8px' }}>FORMATS</div>
              <button onClick={() => handleDownload('png')} className="dl-btn">Standard PNG</button>
              <button onClick={() => handleDownload('jpg')} className="dl-btn">Standard JPG</button>
              <button onClick={() => handleDownload('pdf')} className="dl-btn">Printable PDF</button>
              <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '8px 0' }} />
              <div style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '9px', color: 'rgba(255,255,255,0.4)', padding: '4px 8px' }}>HIGH RESOLUTION (300dpi)</div>
              <button onClick={() => handleDownload('png', true)} className="dl-btn">High-Res PNG</button>
            </div>
          )}
        </div>

        {/* Social Row */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => handleShare('x')} className="social-btn" title="Share to X" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </button>
          <button onClick={() => handleShare('ig')} className="social-btn" title="Save Instagram Story" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
            Story
          </button>
          <button onClick={() => handleShare('wa')} className="social-btn" title="Save WhatsApp Status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
            Status
          </button>
          <button onClick={() => handleShare('in')} className="social-btn" title="Share to LinkedIn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
          </button>
          <button onClick={() => handleShare('link')} className="social-btn" title="Copy Link" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            </svg>
            COPY LINK
          </button>
        </div>

        <p
          style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '10px',
            color: 'rgba(255,255,255,0.3)',
            textAlign: 'center',
            marginTop: '8px',
          }}
        >
          <a href="https://hackerhousegoa.com" target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }} onMouseEnter={e => e.currentTarget.style.color = '#E8198B'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}>
            HACKER HOUSE गोवा · GOA, INDIA · 28–31 OCT 2026 · 2:47 PM STUDIO
          </a>
        </p>
      </div>
      <div style={{ height: '40px' }} />
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulseGlow {
          0% { transform: scale(0.95); opacity: 0; box-shadow: 0 0 0 0 rgba(200,240,16, 0.7); }
          50% { opacity: 1; }
          100% { transform: scale(1.05); opacity: 0; box-shadow: 0 0 0 30px rgba(200,240,16, 0); }
        }
        .edit-btn {
          width: 100%; text-align: left; padding: 8px 12px; background: transparent; color: rgba(255,255,255,0.7);
          border: none; border-radius: 4px; font-family: var(--font-space-mono), monospace; font-size: 11px;
          cursor: pointer; transition: all 0.2s;
        }
        .edit-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .dl-btn {
          width: 100%; text-align: left; padding: 8px 12px; background: transparent; color: #fff;
          border: none; border-radius: 4px; font-family: var(--font-space-mono), monospace; font-size: 11px;
          cursor: pointer; transition: all 0.2s;
        }
        .dl-btn:hover { background: rgba(200,240,16,0.1); color: #c8f010; }
        .social-btn {
          padding: 12px; background: rgba(232,25,139,0.15); color: #E8198B; border: 1px solid rgba(232,25,139,0.5);
          border-radius: 4px; cursor: pointer; transition: all 0.2s; font-family: var(--font-space-mono), monospace;
          font-weight: 700; font-size: 13px; flex: 1; display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 15px rgba(232,25,139,0.25), inset 0 0 10px rgba(232,25,139,0.1);
        }
        .social-btn svg {
          filter: drop-shadow(0 0 6px rgba(232,25,139,0.8));
          transition: all 0.2s;
        }
        .social-btn:hover { 
          background: #E8198B; 
          color: #fff; 
          border-color: #E8198B;
          box-shadow: 0 0 25px rgba(232,25,139,0.6), inset 0 0 15px rgba(255,255,255,0.2); 
        }
        .social-btn:hover svg {
          filter: drop-shadow(0 0 8px rgba(255,255,255,0.9));
        }
      `}} />
      </div>
    </main>
  )
}
