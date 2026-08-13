/**
 * Theme definitions for both PFP Frame and ID Card
 */

export interface CardTheme {
  id: string
  label: string
  emoji: string
  description: string
  bg: string          // Outer card / dark background
  primary: string     // Sidebar / border / headline accent color
  accent: string      // Accent box / badge / glow color
  text: string        // Body text on dark backgrounds
  subText: string     // Secondary text on dark backgrounds
  headerBg: string    // Header band background (dark environments)
  headerText: string  // Header text on headerBg
  photoBorder: string // Photo slot border color
  badgeBg: string     // गोवा badge background
  scanLines: boolean  // CRT scan-line texture
  gradient: string    // CSS gradient for preview card bg
  glowColor: string   // Glow / drop shadow color
  // Badge-style card layout (new)
  cardBody: string    // Light card body background color
  cardBodyText: string// Dark text on light card body
  sidebarText: string // Text on sidebar strip
  nameBg: string      // Name section dark pill background
}

export const THEMES: CardTheme[] = [
  {
    id: 'classic',
    label: 'CLASSIC',
    emoji: '🌿',
    description: 'Original brand — forest green & gold',
    bg: '#164A2E',
    primary: '#F5C518',
    accent: '#E8198B',
    text: '#F5C518',
    subText: 'rgba(245,197,24,0.6)',
    headerBg: '#F5C518',
    headerText: '#164A2E',
    photoBorder: '#F5C518',
    badgeBg: '#E8198B',
    scanLines: false,
    gradient: 'linear-gradient(145deg, #1e6037 0%, #164A2E 60%, #0d2e1c 100%)',
    glowColor: 'rgba(245,197,24,0.3)',
    cardBody: '#F8F9F4',
    cardBodyText: '#0A1A0A',
    sidebarText: '#0A1A0A',
    nameBg: '#164A2E',
  },
  {
    id: 'cyber',
    label: 'CYBER',
    emoji: '⚡',
    description: 'Neon night — lime green & hot pink',
    bg: '#050a07',
    primary: '#c8f010',
    accent: '#E8198B',
    text: '#c8f010',
    subText: 'rgba(200,240,16,0.55)',
    headerBg: '#0f1a0a',
    headerText: '#c8f010',
    photoBorder: '#E8198B',
    badgeBg: '#E8198B',
    scanLines: true,
    gradient: 'linear-gradient(145deg, #0d1a0f 0%, #080d12 60%, #050809 100%)',
    glowColor: 'rgba(200,240,16,0.3)',
    cardBody: '#F2FBE8',
    cardBodyText: '#0a1a00',
    sidebarText: '#0a1a00',
    nameBg: '#0a1a00',
  },
  {
    id: 'ocean',
    label: 'OCEAN',
    emoji: '🌊',
    description: 'Deep sea — navy & electric cyan',
    bg: '#040e1c',
    primary: '#00D4FF',
    accent: '#FF6B35',
    text: '#00D4FF',
    subText: 'rgba(0,212,255,0.55)',
    headerBg: '#00D4FF',
    headerText: '#071828',
    photoBorder: '#00D4FF',
    badgeBg: '#FF6B35',
    scanLines: false,
    gradient: 'linear-gradient(145deg, #0a2540 0%, #071828 60%, #040f1a 100%)',
    glowColor: 'rgba(0,212,255,0.3)',
    cardBody: '#EAF7FF',
    cardBodyText: '#001824',
    sidebarText: '#001824',
    nameBg: '#071828',
  },
  {
    id: 'midnight',
    label: 'MIDNIGHT',
    emoji: '🔮',
    description: 'Deep space — violet & amber',
    bg: '#08040f',
    primary: '#9D4EDD',
    accent: '#F59E0B',
    text: '#C77DFF',
    subText: 'rgba(199,125,255,0.55)',
    headerBg: '#9D4EDD',
    headerText: '#FFFFFF',
    photoBorder: '#9D4EDD',
    badgeBg: '#F59E0B',
    scanLines: false,
    gradient: 'linear-gradient(145deg, #1a0e2e 0%, #0e0916 60%, #08060f 100%)',
    glowColor: 'rgba(157,78,221,0.35)',
    cardBody: '#F4EEFF',
    cardBodyText: '#160825',
    sidebarText: '#FFFFFF',
    nameBg: '#160825',
  },
  {
    id: 'inferno',
    label: 'INFERNO',
    emoji: '🔥',
    description: 'Heat wave — dark ash & fire orange',
    bg: '#0d0400',
    primary: '#FF6B00',
    accent: '#FFD700',
    text: '#FF8C42',
    subText: 'rgba(255,107,0,0.55)',
    headerBg: '#FF6B00',
    headerText: '#130704',
    photoBorder: '#FF6B00',
    badgeBg: '#FFD700',
    scanLines: false,
    gradient: 'linear-gradient(145deg, #241005 0%, #130704 60%, #0a0402 100%)',
    glowColor: 'rgba(255,107,0,0.35)',
    cardBody: '#FFF5EC',
    cardBodyText: '#200700',
    sidebarText: '#200700',
    nameBg: '#200700',
  },
  {
    id: 'arctic',
    label: 'ARCTIC',
    emoji: '❄️',
    description: 'Ice cold — deep steel & glacier blue',
    bg: '#030810',
    primary: '#4FC3F7',
    accent: '#E040FB',
    text: '#B3E5FC',
    subText: 'rgba(179,229,252,0.55)',
    headerBg: '#4FC3F7',
    headerText: '#060e1a',
    photoBorder: '#4FC3F7',
    badgeBg: '#E040FB',
    scanLines: true,
    gradient: 'linear-gradient(145deg, #0a1828 0%, #060e1a 60%, #030810 100%)',
    glowColor: 'rgba(79,195,247,0.3)',
    cardBody: '#EAF6FF',
    cardBodyText: '#020C18',
    sidebarText: '#020C18',
    nameBg: '#020C18',
  },
]

export const DEFAULT_THEME = THEMES[0]
