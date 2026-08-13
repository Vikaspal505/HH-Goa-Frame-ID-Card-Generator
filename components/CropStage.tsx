'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Cropper from 'react-easy-crop'
import type { Area, Point } from 'react-easy-crop'

export type ExportFormat = 'idcard' | 'passport' | 'square' | 'story' | 'custom'
type AspectRatio = { id: ExportFormat; label: string; value: number; width: number; height: number }

export const PRESETS: AspectRatio[] = [
  { id: 'idcard', label: 'ID Card', value: 4 / 5, width: 1200, height: 1500 },
  { id: 'passport', label: 'Passport', value: 3.5 / 4.5, width: 600, height: 800 },
  { id: 'square', label: 'Square', value: 1, width: 1000, height: 1000 },
  { id: 'story', label: 'Story', value: 9 / 16, width: 1080, height: 1920 },
]

export interface CropState {
  crop: Point
  zoom: number
  rotation: number
  flip: { horizontal: boolean; vertical: boolean }
  filters: { brightness: number; contrast: number; saturation: number }
}

const DEFAULT_STATE: CropState = {
  crop: { x: 0, y: 0 },
  zoom: 1,
  rotation: 0,
  flip: { horizontal: false, vertical: false },
  filters: { brightness: 100, contrast: 100, saturation: 100 },
}

interface CropStageProps {
  imageSrc: string
  format: 'pfp' | 'card'
  onCropComplete: (croppedAreaPixels: Area, state: CropState) => void
  onNext: (selectedFormats: ExportFormat[], state: CropState) => void
  onBack: () => void
}

export default function CropStage({
  imageSrc,
  format: initialFormat,
  onCropComplete,
  onNext,
  onBack,
}: CropStageProps) {
  const [aspectPreset, setAspectPreset] = useState<AspectRatio>(
    initialFormat === 'pfp' ? PRESETS[2] : PRESETS[0]
  )
  const [gridStyle, setGridStyle] = useState<'thirds' | 'cross' | 'none'>('thirds')
  const [selectedExports, setSelectedExports] = useState<ExportFormat[]>([aspectPreset.id])
  const [isPrecisionOpen, setIsPrecisionOpen] = useState(false)
  
  const [crop, setCrop] = useState<Point>(DEFAULT_STATE.crop)
  const [zoom, setZoom] = useState(DEFAULT_STATE.zoom)
  const [rotation, setRotation] = useState(DEFAULT_STATE.rotation)
  const [flip, setFlip] = useState(DEFAULT_STATE.flip)
  const [filters, setFilters] = useState(DEFAULT_STATE.filters)

  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [history, setHistory] = useState<CropState[]>([DEFAULT_STATE])
  const [historyIndex, setHistoryIndex] = useState(0)
  const isHistoryUpdate = useRef(false)

  useEffect(() => {
    if (isHistoryUpdate.current) {
      isHistoryUpdate.current = false
      return
    }
    const timer = setTimeout(() => {
      const currentState: CropState = { crop, zoom, rotation, flip, filters }
      setHistory(prev => {
        const newHistory = prev.slice(0, historyIndex + 1)
        const lastState = newHistory[newHistory.length - 1]
        if (JSON.stringify(lastState) !== JSON.stringify(currentState)) {
          return [...newHistory, currentState]
        }
        return newHistory
      })
      setHistoryIndex(prev => Math.min(prev + 1, history.length))
    }, 400)
    return () => clearTimeout(timer)
  }, [crop, zoom, rotation, flip, filters, history, historyIndex])

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      isHistoryUpdate.current = true
      const prevState = history[historyIndex - 1]
      setCrop(prevState.crop)
      setZoom(prevState.zoom)
      setRotation(prevState.rotation)
      setFlip(prevState.flip)
      setFilters(prevState.filters)
      setHistoryIndex(historyIndex - 1)
    }
  }, [history, historyIndex])

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      isHistoryUpdate.current = true
      const nextState = history[historyIndex + 1]
      setCrop(nextState.crop)
      setZoom(nextState.zoom)
      setRotation(nextState.rotation)
      setFlip(nextState.flip)
      setFilters(nextState.filters)
      setHistoryIndex(historyIndex + 1)
    }
  }, [history, historyIndex])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') {
        if (e.shiftKey) handleRedo()
        else handleUndo()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleUndo, handleRedo])

  const handleCropChangeComplete = useCallback(
    (_croppedArea: Area, pixels: Area) => {
      setCroppedAreaPixels(pixels)
      onCropComplete(pixels, { crop, zoom, rotation, flip, filters })
    },
    [onCropComplete, crop, zoom, rotation, flip, filters]
  )

  useEffect(() => {
    if (!croppedAreaPixels || !imageSrc) return
    let cancelled = false

    const generatePreview = async () => {
      try {
        const image = new window.Image()
        image.crossOrigin = 'anonymous'
        await new Promise<void>((res, rej) => {
          image.onload = () => res()
          image.onerror = rej
          image.src = imageSrc
        })
        if (cancelled) return

        const PREV_W = 150
        const PREV_H = Math.round(PREV_W / aspectPreset.value)

        const sourceCanvas = document.createElement('canvas')
        const sourceCtx = sourceCanvas.getContext('2d')!
        
        const rotRad = (rotation * Math.PI) / 180
        const bBoxWidth = Math.abs(Math.cos(rotRad) * image.width) + Math.abs(Math.sin(rotRad) * image.height)
        const bBoxHeight = Math.abs(Math.sin(rotRad) * image.width) + Math.abs(Math.cos(rotRad) * image.height)
        
        let scale = 1
        if (bBoxWidth > 1200 || bBoxHeight > 1200) {
          scale = 1200 / Math.max(bBoxWidth, bBoxHeight)
        }
        
        sourceCanvas.width = bBoxWidth * scale
        sourceCanvas.height = bBoxHeight * scale
        
        sourceCtx.translate((bBoxWidth * scale) / 2, (bBoxHeight * scale) / 2)
        sourceCtx.rotate(rotRad)
        sourceCtx.scale((flip.horizontal ? -1 : 1) * scale, (flip.vertical ? -1 : 1) * scale)
        sourceCtx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`
        sourceCtx.translate(-image.width / 2, -image.height / 2)
        sourceCtx.drawImage(image, 0, 0)

        const canvas = document.createElement('canvas')
        canvas.width = PREV_W
        canvas.height = PREV_H
        const ctx = canvas.getContext('2d')!

        const cX = croppedAreaPixels.x * scale
        const cY = croppedAreaPixels.y * scale
        const cW = croppedAreaPixels.width * scale
        const cH = croppedAreaPixels.height * scale

        ctx.drawImage(sourceCanvas, cX, cY, cW, cH, 0, 0, PREV_W, PREV_H)

        if (!cancelled) {
          setPreviewUrl(canvas.toDataURL('image/jpeg', 0.6))
        }
      } catch {
        // ignore errors
      }
    }

    const timeout = setTimeout(generatePreview, 100)
    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [croppedAreaPixels, imageSrc, aspectPreset, rotation, flip, filters])

  const handleReset = () => {
    isHistoryUpdate.current = false
    setCrop(DEFAULT_STATE.crop)
    setZoom(DEFAULT_STATE.zoom)
    setRotation(DEFAULT_STATE.rotation)
    setFlip(DEFAULT_STATE.flip)
    setFilters(DEFAULT_STATE.filters)
  }

  const toggleExport = (id: ExportFormat) => {
    setSelectedExports(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    )
  }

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

      <div className="relative z-10 flex flex-col h-full w-full max-w-5xl mx-auto border-l border-r border-[#c8f01022] shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-[#060f0a99]">
      
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid rgba(200,240,16,0.15)' }}>
          <button onClick={onBack} style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', fontWeight: 700, color: '#c8f010', background: 'rgba(200,240,16,0.1)', border: '1px solid rgba(200,240,16,0.2)', borderRadius: '4px', cursor: 'pointer', padding: '8px 16px', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(200,240,16,0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(200,240,16,0.1)'}>
            ← BACK
          </button>
          
          <div className="flex gap-2">
            {PRESETS.map(preset => (
              <button
                key={preset.id}
                onClick={() => setAspectPreset(preset)}
                style={{
                  fontFamily: 'var(--font-space-mono), monospace', fontSize: '10px', fontWeight: 700,
                  padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', transition: 'all 0.2s',
                  background: aspectPreset.id === preset.id ? '#c8f010' : 'rgba(255,255,255,0.05)',
                  color: aspectPreset.id === preset.id ? '#000' : 'rgba(255,255,255,0.6)',
                  border: `1px solid ${aspectPreset.id === preset.id ? '#c8f010' : 'rgba(255,255,255,0.1)'}`
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => onNext(selectedExports, { crop, zoom, rotation, flip, filters })}
            disabled={!croppedAreaPixels || selectedExports.length === 0}
            style={{
              padding: '10px 24px', fontSize: '13px', fontWeight: 700, fontFamily: 'var(--font-space-mono), monospace',
              borderRadius: '4px', background: '#E8198B', color: '#fff', border: 'none',
              opacity: croppedAreaPixels && selectedExports.length > 0 ? 1 : 0.5,
              cursor: croppedAreaPixels && selectedExports.length > 0 ? 'pointer' : 'not-allowed',
              boxShadow: croppedAreaPixels && selectedExports.length > 0 ? '0 0 20px rgba(232,25,139,0.5), 2px 2px 0 rgba(0,0,0,0.5)' : 'none',
              letterSpacing: '0.1em', transition: 'all 0.2s',
            }}
          >
            NEXT →
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
          
          <div className="flex flex-col flex-1 border-r border-[#c8f01022]">
            <div style={{ position: 'relative', width: '100%', flexGrow: 1, minHeight: '40vh' }}>
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={aspectPreset.value}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={handleCropChangeComplete}
                showGrid={gridStyle !== 'none'}
                style={{
                  containerStyle: { background: 'transparent' },
                  cropAreaStyle: {
                    border: '2px solid #c8f010',
                    boxShadow: '0 0 0 9999px rgba(0,0,0,0.8), 0 0 20px rgba(200,240,16,0.4)',
                  },
                  mediaStyle: {
                    transform: `translate(${crop.x}px, ${crop.y}px) rotate(${rotation}deg) scale(${zoom * (flip.horizontal ? -1 : 1)}, ${zoom * (flip.vertical ? -1 : 1)})`,
                    filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`
                  }
                }}
              />
              {gridStyle === 'cross' && (
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ position: 'absolute', width: '100%', height: '1px', background: 'rgba(200,240,16,0.5)' }} />
                  <div style={{ position: 'absolute', height: '100%', width: '1px', background: 'rgba(200,240,16,0.5)' }} />
                </div>
              )}
            </div>

            <div className="px-6 py-4 flex flex-col gap-4" style={{ borderTop: '1px solid rgba(200,240,16,0.15)' }}>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button onClick={() => setGridStyle(s => s === 'thirds' ? 'cross' : s === 'cross' ? 'none' : 'thirds')} className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[#c8f010] text-[10px] font-mono hover:bg-white/10">
                    GRID: {gridStyle.toUpperCase()}
                  </button>
                  <button onClick={() => setFlip(f => ({ ...f, horizontal: !f.horizontal }))} className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[#c8f010] text-[10px] font-mono hover:bg-white/10">
                    FLIP H
                  </button>
                  <button onClick={() => setFlip(f => ({ ...f, vertical: !f.vertical }))} className="px-3 py-1 bg-white/5 border border-white/10 rounded text-[#c8f010] text-[10px] font-mono hover:bg-white/10">
                    FLIP V
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleUndo} disabled={historyIndex === 0} className="px-2 py-1 text-white/50 hover:text-white disabled:opacity-30">↶</button>
                  <button onClick={handleRedo} disabled={historyIndex === history.length - 1} className="px-2 py-1 text-white/50 hover:text-white disabled:opacity-30">↷</button>
                  <button onClick={handleReset} className="px-3 py-1 bg-white/5 border border-white/10 rounded text-white text-[10px] font-mono hover:bg-white/10 ml-2">
                    RESET
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] opacity-60 w-12 text-white">ZOOM</span>
                  <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1 h-1 bg-[#c8f010]/20 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-[#c8f010] [&::-webkit-slider-thumb]:rounded-full" />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[12px] opacity-60 w-12 text-white">ROT</span>
                  <input type="range" min={-45} max={45} step={1} value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className="flex-1 h-1 bg-[#c8f010]/20 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-[#c8f010] [&::-webkit-slider-thumb]:rounded-full" />
                </div>
              </div>
            </div>
          </div>

          <div className="w-full md:w-80 flex flex-col bg-[#020503] overflow-y-auto">
            
            <div className="p-4 border-b border-[#c8f010]/10">
              <button onClick={() => setIsPrecisionOpen(!isPrecisionOpen)} className="flex items-center justify-between w-full text-left font-mono text-[11px] text-[#c8f010] font-bold tracking-widest">
                <span>PRECISION CONTROLS</span>
                <span>{isPrecisionOpen ? '▼' : '▶'}</span>
              </button>
              {isPrecisionOpen && (
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-white/50 font-mono">OFFSET X</label>
                    <input type="number" value={Math.round(crop.x)} onChange={(e) => setCrop(c => ({...c, x: Number(e.target.value)}))} className="bg-white/5 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs outline-none focus:border-[#c8f010]" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-white/50 font-mono">OFFSET Y</label>
                    <input type="number" value={Math.round(crop.y)} onChange={(e) => setCrop(c => ({...c, y: Number(e.target.value)}))} className="bg-white/5 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs outline-none focus:border-[#c8f010]" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-white/50 font-mono">ZOOM %</label>
                    <input type="number" value={Math.round(zoom * 100)} onChange={(e) => setZoom(Number(e.target.value)/100)} className="bg-white/5 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs outline-none focus:border-[#c8f010]" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-white/50 font-mono">ROTATE °</label>
                    <input type="number" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className="bg-white/5 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs outline-none focus:border-[#c8f010]" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-b border-[#c8f010]/10">
              <span className="font-mono text-[11px] text-[#c8f010] font-bold tracking-widest block mb-4">ADJUSTMENTS</span>
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between font-mono text-[9px] text-white/60"><span>BRIGHTNESS</span><span>{filters.brightness}%</span></div>
                  <input type="range" min={0} max={200} value={filters.brightness} onChange={(e) => setFilters(f => ({...f, brightness: Number(e.target.value)}))} className="w-full h-1 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:bg-white" />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between font-mono text-[9px] text-white/60"><span>CONTRAST</span><span>{filters.contrast}%</span></div>
                  <input type="range" min={0} max={200} value={filters.contrast} onChange={(e) => setFilters(f => ({...f, contrast: Number(e.target.value)}))} className="w-full h-1 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:bg-white" />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between font-mono text-[9px] text-white/60"><span>SATURATION</span><span>{filters.saturation}%</span></div>
                  <input type="range" min={0} max={200} value={filters.saturation} onChange={(e) => setFilters(f => ({...f, saturation: Number(e.target.value)}))} className="w-full h-1 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:bg-white" />
                </div>
              </div>
            </div>

            <div className="p-4">
              <span className="font-mono text-[11px] text-[#E8198B] font-bold tracking-widest block mb-4">EXPORT TARGETS</span>
              
              <div className="flex flex-col gap-3">
                {PRESETS.map(preset => (
                  <label key={preset.id} className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={selectedExports.includes(preset.id)}
                      onChange={() => toggleExport(preset.id)}
                      className="accent-[#E8198B] w-4 h-4"
                    />
                    <div className="flex-1 flex items-center gap-3">
                      <div className="w-12 h-12 bg-black border border-white/20 rounded overflow-hidden relative shadow-lg shrink-0">
                        {previewUrl && preset.id === aspectPreset.id ? (
                           <img src={previewUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/30 text-[8px] font-mono leading-tight text-center">NOT<br/>PREVIEWED</div>
                        )}
                      </div>
                      <div>
                        <div className="font-mono text-[12px] text-white group-hover:text-[#E8198B] transition-colors">{preset.label}</div>
                        <div className="font-mono text-[9px] text-white/40">{preset.width}x{preset.height}px</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </main>
  )
}
