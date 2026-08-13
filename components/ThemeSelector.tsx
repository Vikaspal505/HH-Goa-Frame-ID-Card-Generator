'use client'

import { useState } from 'react'
import { THEMES, type CardTheme } from '@/lib/themes'

const EMOJI_CATEGORIES = [
  { name: 'Smileys', emojis: ['😀','😁','😂','🤣','😉','😊','😎','😍','🥰','🤔','😴','🤯','🥳','🥺','🥶'] },
  { name: 'Animals', emojis: ['🐶','🐱','🐭','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🦄','🦋'] },
  { name: 'Nature', emojis: ['🌵','🌲','🌳','🌴','🌱','🌿','☘️','🍀','🎍','🪴','🍃','🍂','🍁','🍄','🌺'] },
  { name: 'Objects', emojis: ['💻','🖥️','🖨️','🖱️','🖲️','🕹️','🗜️','💽','💾','💿','📀','📼','📷','📸','📹'] },
  { name: 'Symbols', emojis: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❤️‍🔥','❤️‍🩹','❣️','💕','💞'] },
  { name: 'Flags', emojis: ['🏁','🚩','🎌','🏴','🏳️','🏳️‍🌈','🏳️‍⚧️','🏴‍☠️','🇮🇳','🇺🇸','🇬🇧','🇯🇵','🇰🇷','🇩🇪','🇫🇷'] },
]

interface ThemeSelectorProps {
  format: 'pfp' | 'card'
  selected: CardTheme
  onSelect: (theme: CardTheme) => void
  selectedEmoji: string | null
  onSelectEmoji: (emoji: string | null) => void
  onNext: () => void
  onBack: () => void
}

function MiniCardPreview({ theme, format, selected, selectedEmoji }: { theme: CardTheme; format: 'pfp' | 'card'; selected: boolean; selectedEmoji: string | null }) {
  if (format === 'pfp') {
    return (
      <div style={{
        width: '100%',
        paddingBottom: '100%',
        position: 'relative',
        borderRadius: '50%',
        border: `3px solid ${theme.primary}`,
        boxShadow: selected ? `0 0 18px ${theme.primary}88, 0 0 4px ${theme.accent}66` : 'none',
        overflow: 'hidden',
        background: theme.gradient,
        transition: 'box-shadow 0.2s',
      }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          {/* Scan lines */}
          {theme.scanLines && (
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.12) 3px, rgba(0,0,0,0.12) 4px)',
            }} />
          )}
          {/* Mini border ring */}
          <div style={{
            position: 'absolute', inset: '6px', borderRadius: '50%',
            border: `2px solid ${theme.primary}55`,
          }} />
          {/* "HH" text */}
          {selectedEmoji && <span style={{ fontSize: '16px', zIndex: 1, marginBottom: '-4px' }}>{selectedEmoji}</span>}
          {!selectedEmoji && <span style={{ fontFamily: 'var(--font-playfair), serif', fontWeight: 900, fontSize: '13px', color: theme.primary, textShadow: `1px 1px 0 #000`, letterSpacing: '-0.01em', zIndex: 1 }}>HH</span>}
          <span style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '7px', color: theme.accent, letterSpacing: '0.08em', zIndex: 1 }}>GOA</span>
          {/* Badge */}
          <div style={{
            position: 'absolute', top: '8px', right: '8px', transform: 'rotate(-6deg)',
            background: theme.accent, color: '#fff', borderRadius: '50%',
            width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '7px', fontWeight: 700, border: '1.5px solid #fff',
            boxShadow: '1px 1px 0 #000',
          }}>गो</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      width: '100%', aspectRatio: '4/5',
      background: theme.gradient,
      borderRadius: '8px',
      border: `1.5px solid ${selected ? theme.primary : theme.primary + '44'}`,
      boxShadow: selected ? `0 0 16px ${theme.primary}66, 0 0 4px ${theme.accent}44` : 'none',
      overflow: 'hidden', position: 'relative',
      transition: 'box-shadow 0.2s, border-color 0.2s',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
    }}>
      {/* Scan lines texture */}
      {theme.scanLines && (
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 3px)',
          zIndex: 1,
        }} />
      )}

      {/* Lanyard clip (mini) */}
      <div style={{
        position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
        width: '8px', height: '10px', background: '#777',
        borderRadius: '0 0 2px 2px', zIndex: 3,
      }} />

      {/* Card body */}
      <div style={{
        width: '86%', height: '88%',
        background: theme.cardBody,
        borderRadius: '6px',
        position: 'relative', zIndex: 2,
        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
        border: `1px solid ${theme.primary}44`,
        display: 'flex', flexDirection: 'column',
        padding: '6px 4px', gap: '4px',
      }}>
        {/* Header row */}
        <div style={{ display: 'flex', gap: '3px' }}>
          {/* Logo box */}
          <div style={{ width: '12px', height: '12px', background: theme.bg, borderRadius: '2px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {selectedEmoji && <span style={{ fontSize: '9px', lineHeight: 1 }}>{selectedEmoji}</span>}
          </div>
          {/* Title area */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
            <div style={{ height: '3px', width: '80%', background: theme.cardBodyText, opacity: 0.8, borderRadius: '1px' }} />
            <div style={{ height: '2px', width: '40%', background: theme.cardBodyText, opacity: 0.4, borderRadius: '1px' }} />
          </div>
          {/* Accent box */}
          <div style={{ width: '12px', height: '12px', background: theme.accent, borderRadius: '2px', flexShrink: 0 }} />
        </div>

        {/* Middle row */}
        <div style={{ display: 'flex', gap: '3px', flex: 1 }}>
          {/* Photo */}
          <div style={{ flex: 1, background: `${theme.bg}cc`, borderRadius: '2px', border: `1px solid ${theme.primary}66`, position: 'relative' }}>
            {/* Goa Badge */}
            <div style={{
              position: 'absolute', top: '2px', right: '2px',
              width: '6px', height: '6px', borderRadius: '50%', background: theme.badgeBg
            }} />
          </div>
          {/* Sidebar */}
          <div style={{ width: '12px', background: theme.primary, borderRadius: '2px', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
            {/* Fake rotated text line */}
            <div style={{ position: 'absolute', top: '2px', bottom: '2px', left: '40%', width: '2px', background: theme.sidebarText, opacity: 0.5, borderRadius: '1px' }} />
          </div>
        </div>

        {/* Footer (name pill) */}
        <div style={{
          height: '18px', background: theme.nameBg, borderRadius: '3px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px',
          border: `1px solid ${theme.primary}55`,
        }}>
          <div style={{ height: '4px', width: '60%', background: '#fff', borderRadius: '1px' }} />
          <div style={{ height: '3px', width: '30%', background: `${theme.primary}55`, borderRadius: '1px' }} />
        </div>
      </div>
    </div>
  )
}

export default function ThemeSelector({ format, selected, onSelect, selectedEmoji, onSelectEmoji, onNext, onBack }: ThemeSelectorProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false)
  const [emojiSearch, setEmojiSearch] = useState('')

  const filteredCategories = EMOJI_CATEGORIES.map(cat => ({
    ...cat,
    emojis: cat.emojis.filter(e => emojiSearch === '' || cat.name.toLowerCase().includes(emojiSearch.toLowerCase()))
  })).filter(cat => cat.emojis.length > 0)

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
      
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 24px',
        background: 'rgba(0,0,0,0.4)',
        borderBottom: '1px solid rgba(200,240,16,0.15)',
      }}>
        <button onClick={onBack} style={{
          fontFamily: 'var(--font-space-mono), monospace', fontSize: '12px',
          color: 'rgba(200,240,16,0.7)', background: 'none', border: 'none',
          cursor: 'pointer', padding: '8px 0', letterSpacing: '0.06em',
        }}>← BACK</button>
        <span style={{
          fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px',
          color: 'rgba(200,240,16,0.45)', letterSpacing: '0.14em',
        }}>03 // STYLE + THEME</span>
        <button
          id="btn-theme-next"
          onClick={onNext}
          style={{
            padding: '10px 20px', fontFamily: 'var(--font-space-mono)', fontWeight: 700,
            fontSize: '13px', letterSpacing: '0.08em',
            background: '#E8198B', color: '#fff', border: 'none', cursor: 'pointer',
            boxShadow: '0 0 20px rgba(232,25,139,0.5), 2px 2px 0 rgba(0,0,0,0.4)',
            transition: 'box-shadow 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 0 35px rgba(232,25,139,0.75), 2px 2px 0 rgba(0,0,0,0.4)')}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 0 20px rgba(232,25,139,0.5), 2px 2px 0 rgba(0,0,0,0.4)')}
        >
          GENERATE →
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Title */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{
            fontFamily: 'var(--font-playfair), serif', fontWeight: 900,
            fontSize: 'clamp(28px, 7vw, 48px)', color: '#FFFFFF',
            textShadow: '2px 2px 0 rgba(0,0,0,0.5)', lineHeight: 1.1,
            marginBottom: '4px',
          }}>CHOOSE YOUR</h2>
          <h2 style={{
            fontFamily: 'var(--font-playfair), serif', fontWeight: 900,
            fontSize: 'clamp(28px, 7vw, 48px)', color: '#c8f010',
            textShadow: '2px 2px 0 rgba(0,0,0,0.4), 0 0 20px rgba(200,240,16,0.2)',
            lineHeight: 1.1, marginBottom: '12px',
          }}>STYLE.</h2>
          <p style={{
            fontFamily: 'var(--font-space-mono), monospace', fontSize: '12px',
            color: 'rgba(255,255,255,0.4)', lineHeight: 1.6, maxWidth: '460px',
          }}>
            Pick a theme for your {format === 'pfp' ? 'PFP frame' : 'ID card'}. Each theme uses a different color palette and visual feel.
          </p>
        </div>

        {/* Selected theme info */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '12px 16px', marginBottom: '20px',
          background: `${selected.primary}12`,
          border: `1px solid ${selected.primary}44`,
          borderLeft: `3px solid ${selected.primary}`,
          transition: 'all 0.3s',
          position: 'relative',
        }}>
          <span style={{ fontSize: '22px' }}>{selectedEmoji || selected.emoji}</span>
          <div>
            <div style={{
              fontFamily: 'var(--font-space-mono), monospace', fontWeight: 700,
              fontSize: '13px', color: selected.primary, letterSpacing: '0.08em',
              textShadow: `0 0 8px ${selected.primary}66`,
            }}>
              {selected.label} SELECTED
            </div>
            <div style={{
              fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px',
              color: 'rgba(255,255,255,0.4)', marginTop: '2px',
            }}>
              {selected.description}
            </div>
          </div>
          
          {/* Emoji Picker Button */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
                style={{
                  fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', fontWeight: 700,
                  display: 'flex', alignItems: 'center', gap: '6px',
                  background: 'rgba(0,0,0,0.4)', color: '#fff', border: `1px solid ${selected.primary}44`,
                  padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', transition: 'all 0.2s',
                  boxShadow: `0 0 10px rgba(0,0,0,0.5)`,
                }}
                onMouseEnter={e => { e.currentTarget.style.border = `1px solid ${selected.primary}`; e.currentTarget.style.boxShadow = `0 0 12px ${selected.primary}44` }}
                onMouseLeave={e => { e.currentTarget.style.border = `1px solid ${selected.primary}44`; e.currentTarget.style.boxShadow = `0 0 10px rgba(0,0,0,0.5)` }}
              >
                <span>{selectedEmoji || '😀'}</span>
                <span>EMOJI</span>
              </button>
              
              {/* Popover */}
              {isEmojiPickerOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 50,
                  width: '280px', background: '#0a100d',
                  border: `1px solid ${selected.primary}66`,
                  borderRadius: '6px', padding: '12px',
                  boxShadow: `0 4px 20px rgba(0,0,0,0.8), 0 0 15px ${selected.primary}33`,
                }}>
                  <input 
                    type="text" 
                    placeholder="Search emojis..."
                    value={emojiSearch}
                    onChange={(e) => setEmojiSearch(e.target.value)}
                    style={{
                      width: '100%', background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)', color: '#fff',
                      padding: '6px 10px', borderRadius: '4px', marginBottom: '12px',
                      fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px',
                      outline: 'none', transition: 'border 0.2s',
                    }}
                    onFocus={e => e.currentTarget.style.border = `1px solid ${selected.primary}`}
                    onBlur={e => e.currentTarget.style.border = '1px solid rgba(255,255,255,0.1)'}
                  />
                  
                  <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }} className="custom-scrollbar">
                    <button
                      onClick={() => { onSelectEmoji(null); setIsEmojiPickerOpen(false) }}
                      style={{
                        width: '100%', textAlign: 'left', padding: '6px 8px', background: 'rgba(255,255,255,0.05)',
                        border: 'none', borderRadius: '4px', color: 'rgba(255,255,255,0.6)',
                        fontFamily: 'var(--font-space-mono), monospace', fontSize: '10px', cursor: 'pointer',
                        marginBottom: '8px',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff' }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)' }}
                    >
                      ✕ Remove Emoji
                    </button>
                    
                    {filteredCategories.map(cat => (
                      <div key={cat.name} style={{ marginBottom: '12px' }}>
                        <div style={{
                          fontFamily: 'var(--font-space-mono), monospace', fontSize: '9px',
                          color: 'rgba(255,255,255,0.4)', marginBottom: '4px', textTransform: 'uppercase',
                        }}>{cat.name}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {cat.emojis.map(emoji => (
                            <button
                              key={emoji}
                              onClick={() => { onSelectEmoji(emoji); setIsEmojiPickerOpen(false) }}
                              style={{
                                width: '28px', height: '28px', fontSize: '16px', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', background: 'transparent',
                                border: 'none', borderRadius: '4px', cursor: 'pointer', transition: 'all 0.1s',
                              }}
                              onMouseEnter={e => { e.currentTarget.style.background = `${selected.primary}33`; e.currentTarget.style.transform = 'scale(1.1)' }}
                              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'scale(1)' }}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Color dots */}
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {[selected.bg, selected.primary, selected.accent].map((c, i) => (
                <div key={i} style={{
                  width: '14px', height: '14px', borderRadius: '50%',
                  background: c, border: '1.5px solid rgba(255,255,255,0.2)',
                  boxShadow: `0 0 6px ${c}88`,
                }} />
              ))}
            </div>
          </div>
        </div>

        {/* Theme grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: '14px',
        }}>
          {THEMES.map((theme) => {
            const isSelected = theme.id === selected.id
            const isHovered = hoveredId === theme.id
            return (
              <button
                key={theme.id}
                id={`theme-${theme.id}`}
                onClick={() => onSelect(theme)}
                onMouseEnter={() => setHoveredId(theme.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: '0', textAlign: 'left',
                  transform: isSelected ? 'scale(1.04)' : isHovered ? 'scale(1.02)' : 'scale(1)',
                  transition: 'transform 0.2s',
                }}
              >
                <div style={{
                  padding: '12px',
                  background: isSelected ? `${theme.primary}10` : isHovered ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
                  border: `1.5px solid ${isSelected ? theme.primary : isHovered ? theme.primary + '44' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '8px',
                  transition: 'all 0.2s',
                  boxShadow: isSelected ? `0 0 16px ${theme.primary}33` : 'none',
                }}>
                  {/* Mini preview */}
                  <div style={{ marginBottom: '10px' }}>
                    <MiniCardPreview theme={theme} format={format} selected={isSelected} selectedEmoji={selectedEmoji} />
                  </div>

                  {/* Theme name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
                    <span style={{ fontSize: '13px' }}>{theme.emoji}</span>
                    <span style={{
                      fontFamily: 'var(--font-space-mono), monospace', fontWeight: 700,
                      fontSize: '11px', letterSpacing: '0.08em',
                      color: isSelected ? theme.primary : 'rgba(255,255,255,0.75)',
                      textShadow: isSelected ? `0 0 8px ${theme.primary}88` : 'none',
                    }}>{theme.label}</span>
                    {isSelected && (
                      <span style={{
                        marginLeft: 'auto', fontSize: '10px',
                        color: theme.primary, opacity: 0.9,
                      }}>✓</span>
                    )}
                  </div>
                  <p style={{
                    fontFamily: 'var(--font-space-mono), monospace', fontSize: '9px',
                    color: 'rgba(255,255,255,0.3)', lineHeight: 1.4,
                    margin: 0,
                  }}>{theme.description}</p>

                  {/* Color palette swatches */}
                  <div style={{ display: 'flex', gap: '4px', marginTop: '8px' }}>
                    {[theme.bg, theme.primary, theme.accent].map((c, i) => (
                      <div key={i} style={{
                        flex: 1, height: '4px', borderRadius: '2px',
                        background: c,
                        boxShadow: isSelected ? `0 0 4px ${c}88` : 'none',
                      }} />
                    ))}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <div style={{ height: '24px' }} />
      </div>

      {/* Bottom bar */}
      <div style={{
        padding: '16px 24px',
        background: 'rgba(0,0,0,0.5)',
        borderTop: '1px solid rgba(200,240,16,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{
          fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px',
          color: 'rgba(255,255,255,0.3)',
        }}>
          {selectedEmoji || selected.emoji} <span style={{ color: selected.primary }}>{selected.label}</span> · {format === 'pfp' ? '1000×1000px' : '1200×1500px'}
        </div>
        <button
          onClick={onNext}
          style={{
            padding: '12px 24px', fontFamily: 'var(--font-space-mono)', fontWeight: 700,
            fontSize: '13px', letterSpacing: '0.08em',
            background: '#E8198B', color: '#fff', border: 'none', cursor: 'pointer',
            boxShadow: '0 0 20px rgba(232,25,139,0.4)',
            borderRadius: '4px',
          }}
        >
          GENERATE MY CARD →
        </button>
      </div>
      
      </div>
    </main>
  )
}
