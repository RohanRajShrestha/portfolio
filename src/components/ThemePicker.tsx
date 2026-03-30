import { useState, useEffect } from 'react'
import { FaPalette, FaSun, FaMoon } from 'react-icons/fa'
import './ThemePicker.css'

interface ColorTheme {
  name: string
  accent: string
  accentDark: string
}

const COLOR_THEMES: ColorTheme[] = [
  { name: 'Purple', accent: '#6c63ff', accentDark: '#4834d4' },
  { name: 'Cyan', accent: '#00bcd4', accentDark: '#0097a7' },
  { name: 'Green', accent: '#4caf50', accentDark: '#388e3c' },
  { name: 'Orange', accent: '#ff9800', accentDark: '#f57c00' },
  { name: 'Pink', accent: '#e91e63', accentDark: '#c2185b' },
  { name: 'Red', accent: '#f44336', accentDark: '#d32f2f' },
  { name: 'Teal', accent: '#009688', accentDark: '#00796b' },
  { name: 'Gold', accent: '#ffc107', accentDark: '#ffa000' },
]

type Mode = 'dark' | 'light'

function getStoredTheme(): { color: number; mode: Mode } {
  try {
    const stored = localStorage.getItem('portfolio_theme')
    if (stored) return JSON.parse(stored)
  } catch { /* ignore */ }
  return { color: 0, mode: 'dark' }
}

function applyTheme(colorIdx: number, mode: Mode) {
  const theme = COLOR_THEMES[colorIdx] || COLOR_THEMES[0]
  const root = document.documentElement

  // Accent colors
  root.style.setProperty('--accent', theme.accent)
  root.style.setProperty('--accent-dark', theme.accentDark)
  root.style.setProperty('--accent-alpha', hexToAlpha(theme.accent, 0.15))
  root.style.setProperty('--accent-alpha-light', hexToAlpha(theme.accent, 0.08))
  root.style.setProperty('--accent-glow', hexToAlpha(theme.accent, 0.4))

  // Mode colors
  if (mode === 'dark') {
    root.style.setProperty('--bg', '#0a0a0a')
    root.style.setProperty('--bg-alt', '#0f0f14')
    root.style.setProperty('--bg-card', 'rgba(255, 255, 255, 0.02)')
    root.style.setProperty('--bg-card-hover', 'rgba(255, 255, 255, 0.04)')
    root.style.setProperty('--border', 'rgba(255, 255, 255, 0.06)')
    root.style.setProperty('--text', '#e0e0e0')
    root.style.setProperty('--text-heading', '#ffffff')
    root.style.setProperty('--text-muted', '#888')
    root.style.setProperty('--text-subtle', '#aaa')
    root.style.setProperty('--scrollbar-bg', '#0a0a0a')
    root.style.setProperty('--navbar-bg', 'rgba(10, 10, 10, 0.9)')
    root.style.setProperty('--shadow', 'rgba(0, 0, 0, 0.4)')
    root.classList.remove('light-mode')
    root.classList.add('dark-mode')
  } else {
    root.style.setProperty('--bg', '#f5f5f7')
    root.style.setProperty('--bg-alt', '#eeeef2')
    root.style.setProperty('--bg-card', 'rgba(0, 0, 0, 0.02)')
    root.style.setProperty('--bg-card-hover', 'rgba(0, 0, 0, 0.05)')
    root.style.setProperty('--border', 'rgba(0, 0, 0, 0.08)')
    root.style.setProperty('--text', '#333333')
    root.style.setProperty('--text-heading', '#111111')
    root.style.setProperty('--text-muted', '#666')
    root.style.setProperty('--text-subtle', '#555')
    root.style.setProperty('--scrollbar-bg', '#f5f5f7')
    root.style.setProperty('--navbar-bg', 'rgba(245, 245, 247, 0.9)')
    root.style.setProperty('--shadow', 'rgba(0, 0, 0, 0.1)')
    root.classList.remove('dark-mode')
    root.classList.add('light-mode')
  }

  localStorage.setItem('portfolio_theme', JSON.stringify({ color: colorIdx, mode }))
}

function hexToAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export default function ThemePicker() {
  const stored = getStoredTheme()
  const [colorIdx, setColorIdx] = useState(stored.color)
  const [mode, setMode] = useState<Mode>(stored.mode)
  const [open, setOpen] = useState(false)

  // Apply theme on mount and changes
  useEffect(() => {
    applyTheme(colorIdx, mode)
  }, [colorIdx, mode])

  const toggleMode = () => {
    setMode((m) => (m === 'dark' ? 'light' : 'dark'))
  }

  return (
    <div className={`theme-picker ${open ? 'open' : ''}`}>
      <button
        className="theme-picker-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Change theme"
        title="Change theme"
      >
        <FaPalette />
      </button>

      {open && (
        <>
          <div className="theme-picker-backdrop" onClick={() => setOpen(false)} />
          <div className="theme-picker-panel">
            {/* Dark/Light toggle */}
            <button className="mode-toggle" onClick={toggleMode} title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
              {mode === 'dark' ? <FaSun /> : <FaMoon />}
              <span>{mode === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <div className="theme-divider" />

            {/* Color swatches */}
            <div className="theme-swatches">
              {COLOR_THEMES.map((theme, i) => (
                <button
                  key={theme.name}
                  className={`theme-swatch ${i === colorIdx ? 'active' : ''}`}
                  style={{ background: theme.accent }}
                  onClick={() => setColorIdx(i)}
                  title={theme.name}
                  aria-label={`${theme.name} theme`}
                >
                  {i === colorIdx && <span className="swatch-check">✓</span>}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
