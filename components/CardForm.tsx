'use client'

import { useState, useCallback } from 'react'
import { generateBuilderTitle } from '@/lib/titleGenerator'

export interface CardFormData {
  name: string
  stackRole: string
  builderTitle: string
}

interface CardFormProps {
  onSubmit: (data: CardFormData) => void
  onBack: () => void
}

const STACK_CHIPS = ["Full-stack", "ML", "iOS", "Design", "Security"]

export default function CardForm({ onSubmit, onBack }: CardFormProps) {
  const [name, setName] = useState('')
  const [stackRole, setStackRole] = useState('')
  const [builderTitle, setBuilderTitle] = useState('Click 🎲 to generate')
  const [titleGenerated, setTitleGenerated] = useState(false)
  const [nameError, setNameError] = useState('')
  const [roleError, setRoleError] = useState('')

  const [focusedInput, setFocusedInput] = useState<string | null>(null)
  const [isRolling, setIsRolling] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const rerollTitle = useCallback(() => {
    if (!stackRole.trim()) {
      setRoleError('Enter your stack/role first to generate a title')
      return
    }
    setRoleError('')
    
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10)
    
    setIsRolling(true)
    let rolls = 0
    const maxRolls = 8
    
    const rollInterval = setInterval(() => {
      // Pass a slightly mutated string to force different titles
      setBuilderTitle(generateBuilderTitle(stackRole + rolls))
      rolls++
      if (rolls >= maxRolls) {
        clearInterval(rollInterval)
        setBuilderTitle(generateBuilderTitle(stackRole))
        setTitleGenerated(true)
        setIsRolling(false)
      }
    }, 60)
  }, [stackRole])

  const handleSubmit = () => {
    let valid = true
    if (!name.trim()) {
      setNameError('Name is required')
      valid = false
    } else {
      setNameError('')
    }
    if (!stackRole.trim()) {
      setRoleError('Stack/Role is required')
      valid = false
    } else {
      setRoleError('')
    }
    if (!valid) return

    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10)
    
    setIsSubmitting(true)
    setTimeout(() => {
      const finalTitle = titleGenerated ? builderTitle : generateBuilderTitle(stackRole)
      onSubmit({ name: name.trim(), stackRole: stackRole.trim(), builderTitle: finalTitle })
    }, 450)
  }

  return (
    <main className="min-h-dvh flex flex-col relative overflow-hidden" style={{ backgroundColor: '#060f0a', backgroundImage: 'url(/bg-goa.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      
      {/* Dark frosted glass overlay */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(10,30,20,0.8) 0%, rgba(6,15,10,0.95) 100%)', backdropFilter: 'blur(10px)' }} />

      <div className="relative z-10 flex flex-col h-full w-full max-w-3xl mx-auto bg-[#060f0a99] border-l border-r border-[#c8f01022] shadow-[0_0_50px_rgba(0,0,0,0.5)]">
      
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4">
          <button onClick={onBack} style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', fontWeight: 700, color: '#c8f010', background: 'rgba(200,240,16,0.1)', border: '1px solid rgba(200,240,16,0.2)', borderRadius: '4px', cursor: 'pointer', padding: '8px 16px', transition: 'all 0.2s' }}>
            ← BACK
          </button>
          <span style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '13px', fontWeight: 700, color: '#fff', letterSpacing: '0.15em', textShadow: '0 0 10px rgba(255,255,255,0.4)' }}>
            YOUR DETAILS
          </span>
          <div style={{ width: '80px' }} />
        </div>

        {/* Step Progress Bar */}
        <div style={{ padding: '0 24px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-space-mono), monospace', fontSize: '10px', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', marginBottom: '8px' }}>
            <span style={{ color: '#E8198B' }}>PHOTO</span>
            <span style={{ color: '#c8f010', textShadow: '0 0 8px rgba(200,240,16,0.5)' }}>DETAILS</span>
            <span>CARD</span>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <div style={{ flex: 1, height: '3px', background: '#E8198B', borderRadius: '2px' }} />
            <div style={{ flex: 1, height: '3px', background: '#c8f010', borderRadius: '2px', boxShadow: '0 0 10px rgba(200,240,16,0.6)' }} />
            <div style={{ flex: 1, height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px' }} />
          </div>
        </div>

        {/* Form Container */}
        <div className="flex-1 px-6 py-4 flex flex-col gap-8 relative" style={{ transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', transform: isSubmitting ? 'scale(0.95) translateY(-20px)' : 'scale(1)', opacity: isSubmitting ? 0 : 1 }}>
          
          <div>
            <h2 style={{ fontFamily: 'var(--font-playfair), serif', fontWeight: 900, fontSize: '42px', color: '#c8f010', textShadow: '2px 2px 0 #0A0A0A, 0 0 30px rgba(200,240,16,0.2)', lineHeight: 1.1, marginBottom: '8px' }}>
              YOUR ID CARD
            </h2>
            <p style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
              Fill in your details to generate your personalized HH Goa 2026 ID card.
            </p>
          </div>

          {/* Name field */}
          <div>
            <label htmlFor="field-name" style={{ display: 'block', fontFamily: 'var(--font-space-mono), monospace', fontSize: '12px', fontWeight: 700, color: '#c8f010', opacity: 0.8, letterSpacing: '0.1em', marginBottom: '8px' }}>
              NAME *
            </label>
            <input
              id="field-name"
              type="text"
              value={name}
              onFocus={() => setFocusedInput('name')}
              onBlur={() => setFocusedInput(null)}
              onChange={(e) => { setName(e.target.value); setNameError('') }}
              placeholder="Your full name"
              style={{ 
                width: '100%', padding: '14px 16px', fontSize: '16px', fontFamily: 'var(--font-space-mono), monospace',
                background: 'rgba(0,0,0,0.5)', color: '#fff', borderRadius: '4px',
                border: `2px solid ${focusedInput === 'name' ? '#E8198B' : 'rgba(200,240,16,0.3)'}`,
                boxShadow: focusedInput === 'name' ? '0 0 20px rgba(232,25,139,0.4)' : 'none',
                transition: 'all 0.2s ease', outline: 'none'
              }}
              maxLength={40}
            />
            {nameError && <p style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', color: '#E8198B', marginTop: '8px' }}>⚠ {nameError}</p>}
          </div>

          {/* Stack/Role field */}
          <div>
            <label htmlFor="field-role" style={{ display: 'block', fontFamily: 'var(--font-space-mono), monospace', fontSize: '12px', fontWeight: 700, color: '#c8f010', opacity: 0.8, letterSpacing: '0.1em', marginBottom: '8px' }}>
              STACK / ROLE *
            </label>
            <input
              id="field-role"
              type="text"
              value={stackRole}
              onFocus={() => setFocusedInput('role')}
              onBlur={() => setFocusedInput(null)}
              onChange={(e) => { setStackRole(e.target.value); setRoleError('') }}
              placeholder="e.g. Full-stack / Rust, iOS Dev"
              style={{ 
                width: '100%', padding: '14px 16px', fontSize: '16px', fontFamily: 'var(--font-space-mono), monospace',
                background: 'rgba(0,0,0,0.5)', color: '#fff', borderRadius: '4px',
                border: `2px solid ${focusedInput === 'role' ? '#E8198B' : 'rgba(200,240,16,0.3)'}`,
                boxShadow: focusedInput === 'role' ? '0 0 20px rgba(232,25,139,0.4)' : 'none',
                transition: 'all 0.2s ease', outline: 'none'
              }}
              maxLength={60}
            />
            
            {/* Tappable Chips */}
            <div className="flex gap-2 flex-wrap mt-3">
              {STACK_CHIPS.map(chip => (
                <button
                  key={chip}
                  onClick={() => {
                    setStackRole(prev => prev ? `${prev}, ${chip}` : chip)
                    setRoleError('')
                  }}
                  style={{
                    fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', fontWeight: 700,
                    padding: '6px 12px', borderRadius: '20px',
                    background: 'rgba(200,240,16,0.1)', color: '#c8f010',
                    border: '1px solid rgba(200,240,16,0.2)', cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(200,240,16,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(200,240,16,0.1)'}
                >
                  + {chip}
                </button>
              ))}
            </div>

            {roleError && <p style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '11px', color: '#E8198B', marginTop: '8px' }}>⚠ {roleError}</p>}
          </div>

          {/* Builder Title */}
          <div>
            <div className="flex items-center justify-between" style={{ marginBottom: '16px' }}>
              <label style={{ fontFamily: 'var(--font-space-mono), monospace', fontSize: '12px', fontWeight: 700, color: '#c8f010', opacity: 0.8, letterSpacing: '0.1em' }}>
                BUILDER TITLE
              </label>
              <button
                id="btn-reroll"
                onClick={rerollTitle}
                title="Reroll title"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px',
                  transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                  transform: isRolling ? 'rotate(360deg) scale(1.2)' : 'rotate(0deg) scale(1)',
                }}
              >
                🎲
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div
                style={{
                  display: 'inline-block',
                  transform: 'rotate(-4deg)',
                  background: titleGenerated ? '#E8198B' : 'rgba(255,255,255,0.05)',
                  color: titleGenerated ? '#fff' : 'rgba(255,255,255,0.5)',
                  padding: '12px 20px',
                  fontFamily: 'var(--font-space-mono), monospace',
                  fontWeight: 700,
                  fontSize: '15px',
                  letterSpacing: '0.05em',
                  boxShadow: titleGenerated ? '4px 4px 0 #000, 0 0 20px rgba(232,25,139,0.5)' : 'none',
                  border: titleGenerated ? '2px solid #fff' : '1px dashed rgba(255,255,255,0.2)',
                  transition: 'all 0.1s ease',
                  opacity: isRolling ? 0.7 : 1,
                  filter: isRolling ? 'blur(1px)' : 'none'
                }}
              >
                {builderTitle}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="mt-auto pt-6">
            <button
              id="btn-generate-card"
              onClick={handleSubmit}
              style={{
                width: '100%', padding: '18px', fontSize: '15px', fontWeight: 700,
                fontFamily: 'var(--font-space-mono), monospace', letterSpacing: '0.1em',
                background: '#c8f010', color: '#000', border: 'none', borderRadius: '4px',
                cursor: 'pointer', transition: 'all 0.2s',
                transform: isSubmitting ? 'scale(0.97)' : 'scale(1)',
                boxShadow: isSubmitting ? 'none' : '0 0 30px rgba(200,240,16,0.3), 4px 4px 0 rgba(0,0,0,1)'
              }}
              onMouseEnter={e => !isSubmitting && (e.currentTarget.style.boxShadow = '0 0 40px rgba(200,240,16,0.5), 4px 4px 0 rgba(0,0,0,1)')}
              onMouseLeave={e => !isSubmitting && (e.currentTarget.style.boxShadow = '0 0 30px rgba(200,240,16,0.3), 4px 4px 0 rgba(0,0,0,1)')}
            >
              GENERATE MY ID CARD →
            </button>
          </div>
          
        </div>
      </div>
    </main>
  )
}
