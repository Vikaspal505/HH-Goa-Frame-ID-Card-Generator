'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { processImageFile } from '@/lib/heicConverter'

type Format = 'pfp' | 'card'

interface LandingHeroProps {
  onImageReady: (blobUrl: string) => void
  format: Format
  onFormatChange: (f: Format) => void
}

export default function LandingHero({ onImageReady, format, onFormatChange }: LandingHeroProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isConverting, setIsConverting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  // Mouse parallax for 3D card
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      setMousePos({
        x: (e.clientX / vw - 0.5) * 2,
        y: (e.clientY / vh - 0.5) * 2,
      })
    }
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  const handleFile = useCallback(async (file: File) => {
    setError(null)
    try {
      const { blobUrl } = await processImageFile(file, setIsConverting)
      onImageReady(blobUrl)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load image.')
    }
  }, [onImageReady])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }, [handleFile])

  const rotX = hovered ? mousePos.y * -12 : -4
  const rotY = hovered ? mousePos.x * 14 : 8
  const cardTransform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0px)`

  return (
    <main
      style={{
        minHeight: '100dvh',
        backgroundColor: '#060f0a',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Interactive        {/* Base background image */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: "url('/bg-goa.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.35, // Darkened for better contrast with glows
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to right, #040906 15%, transparent 60%)', // Slightly darker gradient
        }} />

      {/* Dark overlay to ensure text is legible over the vibrant illustration */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: 'radial-gradient(ellipse at 50% 50%, rgba(10,30,20,0.65) 0%, rgba(6,15,10,0.95) 100%)',
      }} />

      {/* Floating animated orbs for more interactivity */}
      <div style={{
         position: 'absolute', top: '20%', left: '30%',
         width: '400px', height: '400px',
         background: 'radial-gradient(circle, rgba(200,240,16,0.15) 0%, transparent 70%)',
         borderRadius: '50%', filter: 'blur(50px)', zIndex: 0, pointerEvents: 'none',
         transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)`,
         transition: 'transform 0.1s ease-out',
      }} />
      <div style={{
         position: 'absolute', bottom: '10%', right: '20%',
         width: '500px', height: '500px',
         background: 'radial-gradient(circle, rgba(232,25,139,0.15) 0%, transparent 70%)',
         borderRadius: '50%', filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none',
         transform: `translate(${mousePos.x * -40}px, ${mousePos.y * -40}px)`,
         transition: 'transform 0.1s ease-out',
      }} />
      {/* Scan-line texture overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.08) 3px, rgba(0,0,0,0.08) 4px)',
      }} />

      {/* ===== NAV ===== */}
      <nav style={{
        position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 28px',
        borderBottom: '1px solid rgba(245,197,24,0.12)',
      }}>
        <div>
          <div style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontWeight: 700, fontSize: '15px', color: '#c8f010',
            letterSpacing: '0.08em', textShadow: '0 0 12px rgba(200,240,16,0.5)',
          }}>HH GOA</div>
          <div style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontWeight: 400, fontSize: '10px', color: 'rgba(200,240,16,0.5)',
            letterSpacing: '0.18em', marginTop: '1px',
          }}>// BUILDER ID</div>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
        }}>
          <div style={{
            background: '#E8198B', color: '#fff',
            fontFamily: 'var(--font-space-mono), monospace',
            fontWeight: 700, fontSize: '11px',
            letterSpacing: '0.06em', padding: '5px 12px',
            border: '1px solid rgba(255,255,255,0.2)',
            boxShadow: '0 0 12px rgba(232,25,139,0.5)',
          }}>
            GOA · 28–31 OCT 2026
          </div>
        </div>
      </nav>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{
        position: 'relative', zIndex: 10,
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '48% 52%',
        alignItems: 'center',
        gap: '0',
        padding: '0 28px',
        maxWidth: '1440px',
        margin: '0 auto',
        width: '100%',
      }}>
        {/* ===== LEFT: TEXT + CTA ===== */}
        <div style={{ paddingRight: '40px' }}>
          {/* Eyebrow */}
          <div style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '11px', fontWeight: 700,
            color: '#E8198B', letterSpacing: '0.15em',
            marginBottom: '16px',
            textShadow: '0 0 8px rgba(232,25,139,0.6)',
          }}>
            HH GOA 2026
          </div>

          {/* Headline */}
          <h1 style={{
            fontFamily: 'var(--font-playfair), serif',
            fontWeight: 900,
            fontSize: 'clamp(44px, 5.5vw, 82px)',
            lineHeight: 0.95,
            letterSpacing: '-0.02em',
            marginBottom: '8px',
            color: '#FFFFFF',
            textShadow: '3px 3px 0px rgba(0,0,0,0.5)',
          }}>
            MAKE YOUR
          </h1>
          <h1 style={{
            fontFamily: 'var(--font-playfair), serif',
            fontWeight: 900,
            fontSize: 'clamp(44px, 5.5vw, 82px)',
            lineHeight: 0.95,
            letterSpacing: '-0.02em',
            marginBottom: '28px',
            color: '#c8f010',
            textShadow: '3px 3px 0px rgba(0,0,0,0.4), 0 0 30px rgba(200,240,16,0.25)',
          }}>
            BUILDER ID.
          </h1>

          {/* Subtext */}
          <p style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '14px', lineHeight: 1.7,
            color: 'rgba(255,255,255,0.55)',
            marginBottom: '32px',
            maxWidth: '340px',
          }}>
            One photo. Your stack. Your builder energy.<br />
            Create your HH Goa 2026 Builder ID in seconds.
          </p>

          {/* Format toggle - bold interactive tabs */}
          <div style={{
            display: 'flex', gap: '12px', marginBottom: '32px',
          }}>
            <button
              id="toggle-pfp"
              onClick={() => onFormatChange('pfp')}
              onMouseEnter={e => {
                if (format !== 'pfp') e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
              }}
              onMouseLeave={e => {
                if (format !== 'pfp') e.currentTarget.style.background = 'transparent'
              }}
              style={{
                padding: '12px 24px',
                fontFamily: 'var(--font-space-mono), monospace',
                fontSize: '13px', fontWeight: 700,
                letterSpacing: '0.05em',
                background: format === 'pfp' ? 'rgba(200,240,16,0.15)' : 'transparent',
                color: format === 'pfp' ? '#c8f010' : 'rgba(255,255,255,0.4)',
                border: `1.5px solid ${format === 'pfp' ? '#c8f010' : 'rgba(255,255,255,0.15)'}`,
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: format === 'pfp' ? '0 0 15px rgba(200,240,16,0.2)' : 'none',
                display: 'flex', alignItems: 'center', gap: '8px'
              }}
            ><span style={{ fontSize: '16px' }}>◉</span> PFP FRAME</button>

            <button
              id="toggle-card"
              onClick={() => onFormatChange('card')}
              onMouseEnter={e => {
                if (format !== 'card') e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
              }}
              onMouseLeave={e => {
                if (format !== 'card') e.currentTarget.style.background = 'transparent'
              }}
              style={{
                padding: '12px 24px',
                fontFamily: 'var(--font-space-mono), monospace',
                fontSize: '13px', fontWeight: 700,
                letterSpacing: '0.05em',
                background: format === 'card' ? 'rgba(200,240,16,0.15)' : 'transparent',
                color: format === 'card' ? '#c8f010' : 'rgba(255,255,255,0.4)',
                border: `1.5px solid ${format === 'card' ? '#c8f010' : 'rgba(255,255,255,0.15)'}`,
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: format === 'card' ? '0 0 15px rgba(200,240,16,0.2)' : 'none',
                display: 'flex', alignItems: 'center', gap: '8px'
              }}
            ><span style={{ fontSize: '16px' }}>▤</span> ID CARD</button>
          </div>

          {/* CTA — Upload trigger */}
          <div
            onDragEnter={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <button
              id="btn-create-id"
              onClick={() => !isConverting && inputRef.current?.click()}
              disabled={isConverting}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '10px',
                padding: '15px 32px',
                background: '#E8198B',
                color: '#fff',
                fontFamily: 'var(--font-space-mono), monospace',
                fontWeight: 700, fontSize: '14px',
                letterSpacing: '0.1em',
                border: 'none',
                cursor: isConverting ? 'wait' : 'pointer',
                boxShadow: '0 0 30px rgba(232,25,139,0.55), 3px 3px 0 rgba(0,0,0,0.4)',
                transition: 'transform 0.12s, box-shadow 0.12s',
                transform: isDragging ? 'scale(1.02)' : 'scale(1)',
              }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 0 50px rgba(232,25,139,0.8), 3px 3px 0 rgba(0,0,0,0.4)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 0 30px rgba(232,25,139,0.55), 3px 3px 0 rgba(0,0,0,0.4)')}
            >
              {isConverting ? (
                <>
                  <span className="spin" style={{
                    display: 'inline-block', width: '14px', height: '14px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTop: '2px solid #fff', borderRadius: '50%',
                  }} />
                  CONVERTING...
                </>
              ) : (
                <>CREATE MY ID →</>
              )}
            </button>

            {/* Drop hint */}
            <p style={{
              fontFamily: 'var(--font-space-mono), monospace',
              fontSize: '10px', color: 'rgba(255,255,255,0.3)',
              marginTop: '10px', letterSpacing: '0.06em',
            }}>
              {isDragging ? '✦ DROP YOUR PHOTO NOW' : 'OR DRAG YOUR PHOTO ANYWHERE · JPG PNG HEIC'}
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif"
            onChange={handleInput}
            style={{ display: 'none' }}
            id="file-input"
          />

          {/* Feature pills */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '16px',
            marginTop: '28px',
          }}>
            {[
              { icon: '⚡', label: 'INSTANT' },
              { icon: '📱', label: 'MOBILE READY' },
              { icon: '↓', label: 'DOWNLOAD' },
              { icon: '𝕏', label: 'SHARE TO X' },
            ].map(({ icon, label }) => (
              <span key={label} style={{
                fontFamily: 'var(--font-space-mono), monospace',
                fontSize: '10px', fontWeight: 700,
                color: 'rgba(255,255,255,0.35)',
                letterSpacing: '0.08em',
              }}>
                {icon} {label}
              </span>
            ))}
          </div>

          {error && (
            <div style={{
              marginTop: '16px', padding: '10px 14px',
              background: 'rgba(232,25,139,0.12)',
              border: '1px solid #E8198B',
              fontFamily: 'var(--font-space-mono), monospace',
              fontSize: '12px', color: '#E8198B',
            }}>
              ⚠ {error}
            </div>
          )}
        </div>

        {/* ===== RIGHT: 3D CARD ===== */}
        <div
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative', padding: '40px 0',
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Ambient glow blob behind card */}
          <div style={{
            position: 'absolute',
            width: '500px', height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(232,25,139,0.12) 0%, rgba(200,240,16,0.05) 40%, transparent 70%)',
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            filter: 'blur(20px)',
          }} />

          {/* Background "GOA" ghost text */}
          <div style={{
            position: 'absolute',
            fontFamily: 'var(--font-playfair), serif',
            fontWeight: 900, fontSize: '280px',
            color: 'rgba(200,240,16,0.05)',
            letterSpacing: '-0.06em',
            userSelect: 'none', pointerEvents: 'none',
            right: '-40px', top: '50%', transform: 'translateY(-50%)',
            lineHeight: 1,
          }}>GOA</div>

          {/* HUD overlays */}
          <div style={{
            position: 'absolute', top: '30px', left: '20px',
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '10px', color: 'rgba(200,240,16,0.45)',
            letterSpacing: '0.1em', lineHeight: 1.8,
          }}>
            15.2993° N · 74.1348° E
          </div>
          <div style={{
            position: 'absolute', top: '30px', right: '20px',
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '10px', color: 'rgba(200,240,16,0.35)',
            letterSpacing: '0.06em',
          }}>
            HH-GOA-2026-BUILDER-ID
          </div>

          {/* Dot grid */}
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: 'radial-gradient(circle, rgba(200,240,16,0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.6,
          }} />

          {/* 3D Card wrapper with float animation */}
          <style>{`
            @keyframes cardFloat {
              0%, 100% { transform: ${cardTransform} translateY(0px); }
              50% { transform: ${cardTransform} translateY(-14px); }
            }
          `}</style>
          <div
            ref={cardRef}
            style={{
              position: 'relative', zIndex: 10,
              animation: hovered ? 'none' : 'cardFloat 4s ease-in-out infinite',
              transition: hovered ? 'transform 0.05s ease-out' : 'transform 0.6s ease-out',
              transform: hovered ? cardTransform : undefined,
              transformStyle: 'preserve-3d',
              willChange: 'transform',
              filter: 'drop-shadow(0 40px 80px rgba(0,0,0,0.8)) drop-shadow(0 0 40px rgba(232,25,139,0.15))',
            }}
          >
            {/* ===== LANYARD ===== */}
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              marginBottom: '-2px',
            }}>
              {/* Lanyard clip */}
              <div style={{
                width: '32px', height: '18px',
                background: 'linear-gradient(180deg, #888 0%, #555 100%)',
                borderRadius: '4px 4px 0 0',
                border: '1px solid rgba(255,255,255,0.15)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
              }} />
              {/* Lanyard strap */}
              <div style={{
                width: '0', height: '0',
                borderLeft: '20px solid transparent',
                borderRight: '20px solid transparent',
                borderTop: '16px solid #555',
                marginTop: '-1px',
              }} />
              {/* Diagonal stripe part */}
              <div className="glow-hanger" style={{
                width: '40px', height: '60px',
                background: 'repeating-linear-gradient(45deg, #c8f010 0px, #c8f010 8px, #164A2E 8px, #164A2E 16px)',
                borderLeft: '2px solid rgba(0,0,0,0.3)',
                borderRight: '2px solid rgba(0,0,0,0.3)',
              }} />
            </div>

            {/* ===== CARD BODY ===== */}
            <div style={{
              width: '360px',
              background: 'linear-gradient(145deg, #1a4a2e 0%, #0d2e1c 50%, #0a2218 100%)',
              border: '1.5px solid rgba(200,240,16,0.3)',
              borderRadius: '16px',
              overflow: 'hidden',
              position: 'relative',
              animation: 'cardAmbientGlow 3s ease-in-out infinite alternate',
              boxShadow: `
                0 0 0 1px rgba(0,0,0,0.5),
                inset 0 1px 0 rgba(255,255,255,0.1),
                -20px 20px 60px rgba(232,25,139,0.25),
                20px -20px 60px rgba(200,240,16,0.15)
              `,
            }}>
              <style dangerouslySetInnerHTML={{__html: `
                @keyframes cardAmbientGlow {
                  0% { box-shadow: 0 0 0 1px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1), -10px 10px 50px rgba(232,25,139,0.2), 10px -10px 50px rgba(200,240,16,0.1); }
                  100% { box-shadow: 0 0 0 1px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1), -25px 25px 80px rgba(232,25,139,0.35), 25px -25px 80px rgba(200,240,16,0.25); }
                }
                @keyframes ringBreathe {
                  0% { box-shadow: 0 0 0 2px rgba(232,25,139,0.7), 0 0 15px rgba(232,25,139,0.5), inset 0 0 10px rgba(232,25,139,0.5); }
                  100% { box-shadow: 0 0 0 3px rgba(232,25,139,0.9), 0 0 30px rgba(232,25,139,0.8), inset 0 0 20px rgba(232,25,139,0.7); }
                }
                .glow-hanger {
                  box-shadow: 0 -5px 15px rgba(200,240,16,0.3), inset 0 2px 5px rgba(200,240,16,0.2);
                }
              `}} />
              {/* Card inner scan lines */}
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 3px)',
                borderRadius: '16px',
              }} />

              {/* Pink glow edge */}
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, transparent 60%, rgba(232,25,139,0.12) 100%)',
              }} />

              {/* Card content */}
              <div style={{ position: 'relative', zIndex: 3, padding: '20px' }}>
                {/* Card header */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  marginBottom: '16px',
                }}>
                  <span style={{
                    fontFamily: 'var(--font-space-mono), monospace',
                    fontWeight: 900, fontSize: '14px', color: '#c8f010',
                    textShadow: '0 0 10px rgba(200,240,16,0.8), 0 0 2px rgba(200,240,16,1)',
                    letterSpacing: '0.06em',
                  }}>HH GOA</span>
                  <span style={{
                    fontFamily: 'var(--font-space-mono), monospace',
                    fontSize: '9px', color: 'rgba(200,240,16,0.6)',
                    letterSpacing: '0.1em',
                  }}>2026 // BUILDER ID</span>
                </div>

                {/* Photo circle */}
                <div style={{
                  display: 'flex', justifyContent: 'center', marginBottom: '16px',
                }}>
                  <div style={{
                    width: '110px', height: '110px', borderRadius: '50%',
                    background: 'radial-gradient(circle, #1f3d2a 0%, #0d1f15 100%)',
                    border: '2px solid transparent',
                    backgroundClip: 'padding-box',
                    position: 'relative',
                    animation: 'ringBreathe 2.5s ease-in-out infinite alternate',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {/* Placeholder person icon */}
                    <svg width="50" height="54" viewBox="0 0 50 54" fill="none">
                      <circle cx="25" cy="18" r="14" fill="rgba(255,255,255,0.2)" />
                      <path d="M2 54c0-12.703 10.297-23 23-23h0c12.703 0 23 10.297 23 23" fill="rgba(255,255,255,0.2)" />
                    </svg>

                    {/* Pink glow handle badge */}
                    <div style={{
                      position: 'absolute', bottom: '-8px', left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#E8198B',
                      color: '#fff',
                      fontFamily: 'var(--font-space-mono), monospace',
                      fontSize: '10px', fontWeight: 700,
                      padding: '3px 12px',
                      whiteSpace: 'nowrap',
                      borderRadius: '12px',
                      boxShadow: '0 0 15px rgba(232,25,139,0.8), inset 0 0 5px rgba(255,255,255,0.4)',
                      letterSpacing: '0.06em',
                    }}>@yourhandle</div>
                  </div>
                </div>

                {/* Builder Class box */}
                <div 
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(200,240,16,0.15)'
                    e.currentTarget.style.borderColor = 'rgba(200,240,16,0.4)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.borderColor = 'rgba(200,240,16,0.2)'
                  }}
                  style={{
                  background: 'rgba(200,240,16,0.08)',
                  border: '1px solid rgba(200,240,16,0.2)',
                  borderRadius: '6px', padding: '10px 14px',
                  marginBottom: '14px',
                  transition: 'all 0.2s ease',
                }}>
                  <div style={{
                    fontFamily: 'var(--font-space-mono), monospace',
                    fontSize: '9px', color: 'rgba(200,240,16,0.5)',
                    letterSpacing: '0.15em', marginBottom: '4px',
                  }}>BUILDER CLASS</div>
                  <div style={{
                    fontFamily: 'var(--font-playfair), serif',
                    fontWeight: 700, fontSize: '16px', color: '#E8198B',
                    textShadow: '0 0 10px rgba(232,25,139,0.4)',
                    lineHeight: 1.2,
                  }}>YOUR BUILDER<br/>CLASS</div>
                </div>

                {/* Name */}
                <div 
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.05)'
                    e.currentTarget.style.color = '#c8f010'
                    e.currentTarget.style.textShadow = '0 0 20px rgba(200,240,16,0.8), 2px 2px 0 rgba(0,0,0,0.5)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.color = '#FFFFFF'
                    e.currentTarget.style.textShadow = '0 0 10px rgba(255,255,255,0.4), 2px 2px 0 rgba(0,0,0,0.6)'
                  }}
                  style={{
                  fontFamily: 'var(--font-playfair), serif',
                  fontWeight: 900, fontSize: '24px', color: '#FFFFFF',
                  textShadow: '0 0 10px rgba(255,255,255,0.4), 2px 2px 0 rgba(0,0,0,0.6)',
                  letterSpacing: '-0.01em', marginBottom: '10px',
                  textAlign: 'center',
                  transition: 'all 0.2s ease',
                  cursor: 'default',
                }}>YOUR BUILDER</div>

                {/* Role pills */}
                <div style={{
                  display: 'flex', gap: '8px', justifyContent: 'center',
                  marginBottom: '14px',
                }}>
                  <span 
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(200,240,16,0.6), inset 0 0 8px rgba(200,240,16,0.3)'
                      e.currentTarget.style.background = 'rgba(200,240,16,0.25)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = '0 0 8px rgba(200,240,16,0.4), inset 0 0 4px rgba(200,240,16,0.2)'
                      e.currentTarget.style.background = 'rgba(200,240,16,0.15)'
                    }}
                    style={{
                    background: 'rgba(200,240,16,0.15)',
                    border: '1px solid rgba(200,240,16,0.4)',
                    color: '#c8f010', padding: '4px 12px',
                    fontFamily: 'var(--font-space-mono), monospace',
                    fontWeight: 700,
                    fontSize: '10px', borderRadius: '20px',
                    boxShadow: '0 0 8px rgba(200,240,16,0.4), inset 0 0 4px rgba(200,240,16,0.2)',
                    transition: 'all 0.2s ease',
                    cursor: 'default',
                  }}>YOUR STACK</span>
                  <span 
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(232,25,139,0.7), inset 0 0 8px rgba(232,25,139,0.3)'
                      e.currentTarget.style.background = 'rgba(232,25,139,0.25)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = '0 0 8px rgba(232,25,139,0.5), inset 0 0 4px rgba(232,25,139,0.2)'
                      e.currentTarget.style.background = 'rgba(232,25,139,0.15)'
                    }}
                    style={{
                    background: 'rgba(232,25,139,0.15)',
                    border: '1px solid rgba(232,25,139,0.5)',
                    color: '#E8198B', padding: '4px 12px',
                    fontFamily: 'var(--font-space-mono), monospace',
                    fontWeight: 700,
                    fontSize: '10px', borderRadius: '20px',
                    boxShadow: '0 0 8px rgba(232,25,139,0.5), inset 0 0 4px rgba(232,25,139,0.2)',
                    transition: 'all 0.2s ease',
                    cursor: 'default',
                  }}>YOUR ROLE</span>
                </div>

                {/* Footer */}
                <div style={{
                  borderTop: '1px solid rgba(200,240,16,0.12)',
                  paddingTop: '10px',
                  display: 'flex', justifyContent: 'center',
                }}>
                  <span style={{
                    fontFamily: 'var(--font-space-mono), monospace',
                    fontSize: '9px', color: 'rgba(255,255,255,0.3)',
                    letterSpacing: '0.08em',
                  }}>GOA, INDIA · 28–31 OCT 2026</span>
                </div>
              </div>
            </div>

            {/* Reflection overlay on card */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              pointerEvents: 'none', zIndex: 20, borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 40%, rgba(255,255,255,0.02) 100%)',
            }} />
          </div>

          {/* Ground reflection / shadow */}
          <div style={{
            position: 'absolute', bottom: '10px',
            width: '260px', height: '30px',
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)',
            filter: 'blur(8px)',
            transform: `skewX(${mousePos.x * 4}deg)`,
            transition: 'transform 0.1s',
            pointerEvents: 'none',
          }} />
        </div>
      </div>

      {/* ===== STEP INDICATOR BAR ===== */}
      <div style={{
        position: 'relative', zIndex: 10,
        background: 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(8px)',
        borderTop: '1px solid rgba(200,240,16,0.12)',
        padding: '14px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '0',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '100px',
          padding: '4px',
          overflow: 'hidden',
        }}>
          {[
            { num: '01', label: 'PHOTO', active: true },
            { num: '02', label: format === 'card' ? 'DETAILS' : 'CROP', active: false },
            { num: '03', label: 'STYLE + THEME', active: false },
            { num: '04', label: 'GENERATE', active: false },
          ].map(({ num, label, active }, i) => (
            <div key={num} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '8px 20px',
              background: active ? 'rgba(200,240,16,0.15)' : 'transparent',
              borderRadius: '100px',
              transition: 'background 0.2s',
            }}>
              <span style={{
                width: '22px', height: '22px', borderRadius: '50%',
                background: active ? '#c8f010' : 'rgba(255,255,255,0.08)',
                color: active ? '#0a0a0a' : 'rgba(255,255,255,0.3)',
                fontFamily: 'var(--font-space-mono), monospace',
                fontWeight: 700, fontSize: '10px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                boxShadow: active ? '0 0 8px rgba(200,240,16,0.5)' : 'none',
              }}>{num}</span>
              <span style={{
                fontFamily: 'var(--font-space-mono), monospace',
                fontSize: '11px', fontWeight: 700,
                color: active ? '#c8f010' : 'rgba(255,255,255,0.25)',
                letterSpacing: '0.08em',
                whiteSpace: 'nowrap',
              }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Drag overlay */}
      {isDragging && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(232,25,139,0.08)',
          border: '3px dashed #E8198B',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontWeight: 700, fontSize: '24px', color: '#E8198B',
            textShadow: '0 0 20px rgba(232,25,139,0.8)',
            letterSpacing: '0.1em',
          }}>DROP YOUR PHOTO</div>
        </div>
      )}
    </main>
  )
}
