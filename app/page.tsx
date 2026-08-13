'use client'

import { useState, useCallback } from 'react'
import type { Area } from 'react-easy-crop'
import LandingHero from '@/components/LandingHero'
import CropStage, { type CropState, type ExportFormat, PRESETS } from '@/components/CropStage'
import CardForm, { type CardFormData } from '@/components/CardForm'
import ThemeSelector from '@/components/ThemeSelector'
import ResultScreen from '@/components/ResultScreen'
import { getCroppedImg, getCroppedImgFromState } from '@/lib/imageUtils'
import { drawPfpFrame, PFP_SIZE } from '@/lib/canvas/drawPfpFrame'
import { drawIdCard, CARD_W, CARD_H } from '@/lib/canvas/drawIdCard'
import { THEMES, DEFAULT_THEME, type CardTheme } from '@/lib/themes'

type Format = 'pfp' | 'card'
type Step = 'landing' | 'crop' | 'form' | 'theme' | 'generating' | 'result'

export default function HomePage() {
  const [step, setStep] = useState<Step>('landing')
  const [format, setFormat] = useState<Format>('card')
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [cropState, setCropState] = useState<CropState | null>(null)
  
  const [cardFormData, setCardFormData] = useState<CardFormData | null>(null)
  const [selectedTheme, setSelectedTheme] = useState<CardTheme>(DEFAULT_THEME)
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null)
  const [generatedCanvas, setGeneratedCanvas] = useState<HTMLCanvasElement | null>(null)
  const [generateError, setGenerateError] = useState<string | null>(null)

  // Landing → crop
  const handleImageReady = useCallback((blobUrl: string) => {
    setImageSrc(blobUrl)
    setStep('crop')
  }, [])

  // Crop stage updates
  const handleCropComplete = useCallback((pixels: Area, state: CropState) => {
    setCroppedAreaPixels(pixels)
    setCropState(state)
  }, [])

  // Crop "Next" pressed - handles generating standalone exports
  const handleCropNext = useCallback(async (selectedFormats: ExportFormat[], finalState: CropState) => {
    if (!imageSrc) return

    setStep('generating')

    // Generate standalone exports (everything except the main flow format)
    const standalone = selectedFormats.filter(f => f !== 'idcard' && f !== 'pfp')
    for (const formatId of standalone) {
      const preset = PRESETS.find(p => p.id === formatId)
      if (!preset) continue

      try {
        const blobUrl = await getCroppedImgFromState(imageSrc, finalState, preset.width, preset.height)
        
        // Trigger auto-download for standalone exports
        const a = document.createElement('a')
        a.href = blobUrl
        a.download = `hh-goa-${preset.id}.jpg`
        a.click()
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
      } catch (err) {
        console.error("Failed to generate standalone export:", err)
      }
    }

    if (selectedFormats.includes('idcard') || format === 'card') {
      setStep('form')
    } else {
      setStep('theme')
    }
  }, [imageSrc, format])

  // Form submitted (ID Card)
  const handleFormSubmit = useCallback((data: CardFormData) => {
    setCardFormData(data)
    setStep('theme')
  }, [])

  // Theme step → generate
  const generateFinalCard = useCallback(async (options: { scale?: number, showWatermark?: boolean } = {}) => {
    if (!imageSrc || !croppedAreaPixels) return null
    try {
      const QRCode = await import('qrcode')
      const qrCodeUrl = await QRCode.toDataURL(`https://hackerhousegoa.com/verify/${cardFormData?.name?.replace(/\s+/g, '').toLowerCase() || 'guest'}`, { margin: 1, color: { dark: '#000000', light: '#FFFFFF' } })
      
      if (format === 'pfp') {
        const croppedUrl = await getCroppedImg(imageSrc, croppedAreaPixels, { width: PFP_SIZE, height: PFP_SIZE }, cropState || undefined)
        const canvas = await drawPfpFrame(croppedUrl, selectedTheme, { ...options, qrCodeUrl })
        URL.revokeObjectURL(croppedUrl)
        return canvas
      } else {
        if (!cardFormData) return null
        const cardPhotoW = CARD_W - 56 * 2
        const cardPhotoH = Math.round(cardPhotoW * (4 / 3))
        const croppedUrl = await getCroppedImg(imageSrc, croppedAreaPixels, { width: cardPhotoW, height: cardPhotoH }, cropState || undefined)
        const canvas = await drawIdCard(croppedUrl, cardFormData, selectedTheme, { ...options, qrCodeUrl })
        URL.revokeObjectURL(croppedUrl)
        return canvas
      }
    } catch (e) {
      console.error(e)
      return null
    }
  }, [imageSrc, croppedAreaPixels, format, cardFormData, selectedTheme, cropState])

  const handleThemeNext = useCallback(async () => {
    if (!imageSrc || !croppedAreaPixels) return
    setStep('generating')
    setGenerateError(null)

    const canvas = await generateFinalCard()
    if (canvas) {
      setGeneratedCanvas(canvas)
      setStep('result')
    } else {
      setGenerateError('Generation failed. Please try again.')
      setStep('theme')
    }
  }, [imageSrc, croppedAreaPixels, generateFinalCard])

  // Start over
  const handleStartOver = useCallback(() => {
    if (imageSrc) URL.revokeObjectURL(imageSrc)
    setImageSrc(null)
    setCroppedAreaPixels(null)
    setCardFormData(null)
    setGeneratedCanvas(null)
    setGenerateError(null)
    setSelectedTheme(DEFAULT_THEME)
    setStep('landing')
  }, [imageSrc])

  // Generating overlay
  if (step === 'generating') {
    return (
      <main
        className="min-h-dvh flex flex-col items-center justify-center gap-6"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${selectedTheme.bg} 0%, #040808 100%)`,
        }}
      >
        <div
          className="spin"
          style={{
            width: '48px', height: '48px',
            border: `4px solid ${selectedTheme.primary}33`,
            borderTop: `4px solid ${selectedTheme.primary}`,
            borderRadius: '50%',
          }}
        />
        <p
          style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontWeight: 700, fontSize: '14px',
            color: selectedTheme.primary,
            textShadow: `0 0 12px ${selectedTheme.primary}88`,
            letterSpacing: '0.1em',
          }}
        >
          COMPOSITING {selectedTheme.label.toUpperCase()} THEME...
        </p>
        <p
          style={{
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '12px', color: 'rgba(255,255,255,0.3)',
          }}
        >
          {selectedTheme.emoji} Drawing your card on canvas
        </p>
      </main>
    )
  }

  return (
    <>
      {generateError && (
        <div
          style={{
            position: 'fixed', top: '16px', left: '16px', right: '16px',
            padding: '12px 16px',
            background: 'rgba(232,25,139,0.15)', border: '2px solid #E8198B',
            zIndex: 9999,
            fontFamily: 'var(--font-space-mono), monospace',
            fontSize: '13px', color: '#E8198B',
          }}
        >
          ⚠ {generateError}
        </div>
      )}

      {step === 'landing' && (
        <LandingHero
          onImageReady={handleImageReady}
          format={format}
          onFormatChange={setFormat}
        />
      )}

      {step === 'crop' && imageSrc && (
        <CropStage
          imageSrc={imageSrc}
          format={format}
          onCropComplete={handleCropComplete}
          onNext={handleCropNext}
          onBack={() => setStep('landing')}
        />
      )}

      {step === 'form' && (
        <CardForm
          onSubmit={handleFormSubmit}
          onBack={() => setStep('crop')}
        />
      )}

      {step === 'theme' && (
        <ThemeSelector
          format={format}
          selected={selectedTheme}
          onSelect={setSelectedTheme}
          selectedEmoji={selectedEmoji}
          onSelectEmoji={setSelectedEmoji}
          onNext={handleThemeNext}
          onBack={() => setStep(format === 'card' ? 'form' : 'crop')}
        />
      )}

      {step === 'result' && generatedCanvas && (
        <ResultScreen
          canvas={generatedCanvas}
          format={format}
          onStartOver={handleStartOver}
          generateCard={generateFinalCard}
          onJumpToStep={setStep}
        />
      )}
    </>
  )
}
