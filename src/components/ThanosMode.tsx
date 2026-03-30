import { useState, useEffect, useRef, useCallback } from 'react'
import { useFeatureMode } from '../contexts/FeatureModeContext'
import './ThanosMode.css'

const SNAP_DURATION = 120_000

const STONES = [
  { name: 'Power',   color: '#9b59b6', glow: '#8e44ad', section: 'home' },
  { name: 'Space',   color: '#3498db', glow: '#2980b9', section: 'about' },
  { name: 'Reality', color: '#e74c3c', glow: '#c0392b', section: 'projects' },
  { name: 'Soul',    color: '#e67e22', glow: '#d35400', section: 'gitstats' },
  { name: 'Time',    color: '#2ecc71', glow: '#27ae60', section: 'contact' },
  { name: 'Mind',    color: '#f1c40f', glow: '#f39c12', section: 'projects' },
] as const

// Stone x/y positions within their sections — each one distinct
const STONE_OFFSETS = [
  { x: 0.88, y: 0.35 },  // Power  — right side of home
  { x: 0.10, y: 0.55 },  // Space  — left side of about
  { x: 0.92, y: 0.25 },  // Reality — top-right of projects
  { x: 0.08, y: 0.45 },  // Soul   — left of gitstats
  { x: 0.90, y: 0.40 },  // Time   — right of contact
  { x: 0.12, y: 0.72 },  // Mind   — bottom-left of projects
]

const SECTION_IDS = ['home', 'about', 'projects', 'gitstats', 'contact'] as const
const SECTION_LABELS: Record<string, string> = {
  home: '🏠 Home',
  about: '👤 About',
  projects: '💼 Projects',
  gitstats: '📊 Git Stats',
  contact: '📬 Contact',
}

interface DustParticle {
  id: number; x: number; y: number; vx: number; vy: number
  size: number; age: number; maxAge: number; color: string
}

interface Ember {
  id: number; x: number; y: number; vx: number; vy: number
  size: number; life: number; maxLife: number
}

interface SectionLoss {
  section: string
  words: number
  skills: number
  projects: number
  total: number
}

let dpid = 0
let emberId = 0

export default function ThanosMode() {
  const { mode, deactivate } = useFeatureMode()
  const active = mode === 'thanos'

  const [phase, setPhase] = useState<'idle' | 'snap' | 'dusted' | 'restoring' | 'restored'>('idle')
  const [timer, setTimer] = useState(0)
  const [collected, setCollected] = useState<boolean[]>([false,false,false,false,false,false])
  const [dustParticles, setDustParticles] = useState<DustParticle[]>([])
  const [embers, setEmbers] = useState<Ember[]>([])
  const [snapFlash, setSnapFlash] = useState(false)
  const [restoreFlash, setRestoreFlash] = useState(false)
  const [dustedEls, setDustedEls] = useState<Set<Element>>(new Set())
  const [sectionLosses, setSectionLosses] = useState<SectionLoss[]>([])

  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined)
  const startRef = useRef(0)
  const dustAnimRef = useRef(0)
  const emberAnimRef = useRef(0)
  const dustBuf = useRef<DustParticle[]>([])
  const emberBuf = useRef<Ember[]>([])
  const emberFrame = useRef(0)
  const savedThemeVars = useRef<Record<string, string>>({})

  // Stone placements
  const getStonePositions = useCallback(() => {
    return STONES.map((stone, i) => {
      const section = document.getElementById(stone.section)
      if (!section) return null
      const rect = section.getBoundingClientRect()
      const scrollY = window.scrollY
      return {
        x: rect.left + rect.width * STONE_OFFSETS[i].x,
        y: scrollY + rect.top + rect.height * STONE_OFFSETS[i].y,
      }
    })
  }, [])

  const [stonePositions, setStonePositions] = useState<({ x: number; y: number } | null)[]>([])

  // ── Activate ──
  useEffect(() => {
    if (!active) {
      // Restore any dusted elements that weren't restored yet
      document.querySelectorAll('.thanos-dusted').forEach(el => {
        const htmlEl = el as HTMLElement
        htmlEl.style.transition = ''
        htmlEl.style.opacity = ''
        htmlEl.style.filter = ''
        htmlEl.style.transform = ''
        htmlEl.classList.remove('thanos-dusted')
      })
      setPhase('idle')
      setCollected([false, false, false, false, false, false])
      setDustParticles([])
      setEmbers([])
      setSectionLosses([])
      setDustedEls(new Set())
      dustBuf.current = []
      emberBuf.current = []
      removeWarTheme()
      return
    }
    setTimeout(() => setStonePositions(getStonePositions()), 100)
    performSnap()
  }, [active])

  // Recalc stones on scroll
  useEffect(() => {
    if (!active || phase !== 'dusted') return
    const update = () => setStonePositions(getStonePositions())
    window.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [active, phase, getStonePositions])

  // Timer
  useEffect(() => {
    if (phase !== 'dusted') return
    startRef.current = Date.now()
    timerRef.current = setInterval(() => {
      const remaining = Math.max(0, SNAP_DURATION - (Date.now() - startRef.current))
      setTimer(remaining)
      if (remaining <= 0) { clearInterval(timerRef.current); triggerRestore() }
    }, 100)
    return () => clearInterval(timerRef.current)
  }, [phase])

  // All stones → early restore
  useEffect(() => {
    if (phase === 'dusted' && collected.every(Boolean)) {
      clearInterval(timerRef.current)
      setTimeout(() => triggerRestore(), 600)
    }
  }, [collected, phase])

  // ── Ember particle loop ──
  useEffect(() => {
    if (phase !== 'dusted') { emberBuf.current = []; return }
    const loop = () => {
      emberFrame.current++
      const buf = emberBuf.current
      // Spawn embers
      if (emberFrame.current % 4 === 0) {
        buf.push({
          id: ++emberId,
          x: Math.random() * window.innerWidth,
          y: window.innerHeight + 10,
          vx: (Math.random() - 0.5) * 1.5,
          vy: -1.5 - Math.random() * 2,
          size: 2 + Math.random() * 4,
          life: 0,
          maxLife: 100 + Math.random() * 80,
        })
      }
      for (let i = buf.length - 1; i >= 0; i--) {
        const e = buf[i]
        e.life++; e.x += e.vx; e.y += e.vy
        e.vx += (Math.random() - 0.5) * 0.15 // sway
        if (e.life >= e.maxLife) buf.splice(i, 1)
      }
      if (emberFrame.current % 3 === 0) setEmbers([...buf])
      emberAnimRef.current = requestAnimationFrame(loop)
    }
    emberAnimRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(emberAnimRef.current)
  }, [phase])

  // ── Count losses per section ──
  function countSectionLosses(dusted: Set<Element>): SectionLoss[] {
    const losses: SectionLoss[] = []
    for (const sid of SECTION_IDS) {
      const sec = document.getElementById(sid)
      if (!sec) continue
      let words = 0, skills = 0, projects = 0, total = 0
      dusted.forEach(el => {
        if (!sec.contains(el)) return
        total++
        const txt = (el as HTMLElement).innerText || ''
        words += txt.split(/\s+/).filter(Boolean).length
        if (el.classList.contains('skill-tag')) skills++
        if (el.classList.contains('project-card')) projects++
      })
      if (total > 0) losses.push({ section: sid, words, skills, projects, total })
    }
    return losses
  }

  function applyWarTheme() {
    const root = document.documentElement
    const vars: Record<string, string> = {
      '--bg': '#0d0a0e',
      '--bg-alt': '#0d0a0e',
      '--bg-secondary': '#15101a',
      '--bg-card': 'rgba(20, 10, 30, 0.4)',
      '--bg-card-hover': 'rgba(20, 10, 30, 0.6)',
      '--text': '#9a8e7a',
      '--text-heading': '#d4c4a8',
      '--text-muted': '#5a5040',
      '--text-subtle': '#766b59',
      '--border': 'rgba(139, 69, 19, 0.35)',
      '--shadow': 'rgba(0, 0, 0, 0.6)',
      '--navbar-bg': 'rgba(13, 10, 14, 0.95)',
      '--accent': '#c0392b',
      '--accent-dark': '#962d22',
      '--accent-alpha': 'rgba(192, 57, 43, 0.25)',
      '--accent-alpha-light': 'rgba(192, 57, 43, 0.1)',
      '--accent-glow': 'rgba(192, 57, 43, 0.4)',
      '--scrollbar-bg': '#0d0a0e',
    }
    // Save current values
    const saved: Record<string, string> = {}
    for (const key of Object.keys(vars)) {
      saved[key] = root.style.getPropertyValue(key)
    }
    savedThemeVars.current = saved
    // Apply war theme
    for (const [key, val] of Object.entries(vars)) {
      root.style.setProperty(key, val)
    }
    document.body.classList.add('thanos-war-theme')
  }

  function removeWarTheme() {
    const root = document.documentElement
    // Restore saved values
    for (const [key, val] of Object.entries(savedThemeVars.current)) {
      if (val) root.style.setProperty(key, val)
      else root.style.removeProperty(key)
    }
    savedThemeVars.current = {}
    document.body.classList.remove('thanos-war-theme')
  }

  function performSnap() {
    setPhase('snap')
    setSnapFlash(true)
    setTimeout(() => setSnapFlash(false), 600)

    setTimeout(() => {
      // Apply war theme
      applyWarTheme()

      const targets = document.querySelectorAll(
        'h1, h2, h3, p, li, .project-card, .skill-tag, .timeline-element, img:not(.car-vehicle img)'
      )
      const arr = Array.from(targets)
      const shuffled = arr.sort(() => Math.random() - 0.5)
      const half = shuffled.slice(0, Math.floor(shuffled.length / 2))
      const dusted = new Set<Element>()
      half.forEach((el) => {
        const htmlEl = el as HTMLElement
        htmlEl.style.transition = 'opacity 1.5s ease-out, filter 1.5s ease-out, transform 1.5s ease-out'
        htmlEl.style.opacity = '0'
        htmlEl.style.filter = 'blur(4px)'
        htmlEl.style.transform = 'scale(0.95) translateY(-10px)'
        htmlEl.classList.add('thanos-dusted')
        dusted.add(el)
        spawnDustFrom(htmlEl)
      })
      setDustedEls(dusted)
      setSectionLosses(countSectionLosses(dusted))
      setPhase('dusted')
    }, 800)
  }

  function spawnDustFrom(el: HTMLElement) {
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    for (let i = 0; i < 6; i++) {
      dustBuf.current.push({
        id: ++dpid,
        x: cx + (Math.random() - 0.5) * rect.width,
        y: cy + (Math.random() - 0.5) * rect.height,
        vx: (Math.random() - 0.5) * 2.5,
        vy: -Math.random() * 2.5 - 0.5,
        size: 2 + Math.random() * 4,
        age: 0, maxAge: 60 + Math.random() * 60,
        color: `hsl(${30 + Math.random() * 20}, ${60 + Math.random() * 30}%, ${40 + Math.random() * 20}%)`,
      })
    }
    setDustParticles([...dustBuf.current])
  }

  // Dust animation
  useEffect(() => {
    if (dustBuf.current.length === 0) return
    const animate = () => {
      const buf = dustBuf.current
      for (let i = buf.length - 1; i >= 0; i--) {
        buf[i].age++; buf[i].x += buf[i].vx; buf[i].y += buf[i].vy
        buf[i].vy -= 0.02; buf[i].vx *= 0.98
        if (buf[i].age >= buf[i].maxAge) buf.splice(i, 1)
      }
      setDustParticles([...buf])
      if (buf.length > 0) dustAnimRef.current = requestAnimationFrame(animate)
    }
    dustAnimRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(dustAnimRef.current)
  }, [dustParticles.length > 0])

  function triggerRestore() {
    setPhase('restoring')
    setRestoreFlash(true)

    dustedEls.forEach((el) => {
      const htmlEl = el as HTMLElement
      htmlEl.style.transition = 'opacity 1.8s ease-in, filter 1.8s ease-in, transform 1.8s ease-in'
      htmlEl.style.opacity = '1'
      htmlEl.style.filter = 'none'
      htmlEl.style.transform = 'none'
      htmlEl.classList.remove('thanos-dusted')
    })

    setTimeout(() => {
      setRestoreFlash(false)
      removeWarTheme()
      setPhase('restored')
      dustedEls.forEach((el) => {
        const htmlEl = el as HTMLElement
        htmlEl.style.transition = ''; htmlEl.style.opacity = ''
        htmlEl.style.filter = ''; htmlEl.style.transform = ''
      })
      // Keep banner visible for 7 seconds
      setTimeout(() => deactivate(), 7000)
    }, 2500)
  }

  function collectStone(index: number) {
    if (collected[index]) return
    setCollected(prev => { const n = [...prev]; n[index] = true; return n })
  }

  if (!active) return null

  const collectedCount = collected.filter(Boolean).length
  const timerSec = Math.ceil(timer / 1000)
  const timerMin = Math.floor(timerSec / 60)
  const timerSecR = timerSec % 60
  const totalWordsLost = sectionLosses.reduce((a, s) => a + s.words, 0)
  const totalSkillsLost = sectionLosses.reduce((a, s) => a + s.skills, 0)
  const totalProjectsLost = sectionLosses.reduce((a, s) => a + s.projects, 0)

  return (
    <>
      {/* Snap flash */}
      {snapFlash && <div className="thanos-flash snap-flash" />}
      {/* Restore flash */}
      {restoreFlash && <div className="thanos-flash restore-flash" />}

      {/* War theme overlay (fire glow at edges) */}
      {(phase === 'dusted') && <div className="war-overlay" />}

      {/* Floating embers */}
      {embers.map(e => {
        const life = 1 - e.life / e.maxLife
        return (
          <div key={e.id} className="war-ember" style={{
            left: e.x, top: e.y,
            width: e.size, height: e.size,
            opacity: life * 0.9,
          }} />
        )
      })}

      {/* Dust particles */}
      {dustParticles.map(p => {
        const life = 1 - p.age / p.maxAge
        return (
          <div key={p.id} className="thanos-dust" style={{
            position: 'fixed', left: p.x, top: p.y,
            width: p.size, height: p.size,
            opacity: life * 0.8, background: p.color,
            transform: `translate(-50%,-50%) scale(${life})`,
          }} />
        )
      })}

      {/* ── Section loss popouts ── */}
      {phase === 'dusted' && sectionLosses.map(loss => {
        const sec = document.getElementById(loss.section)
        if (!sec) return null
        const rect = sec.getBoundingClientRect()
        return (
          <div key={loss.section} className="war-section-tag" style={{
            position: 'fixed',
            left: rect.left + rect.width / 2,
            top: rect.top + 12,
          }}>
            <span className="war-tag-header">{SECTION_LABELS[loss.section] || loss.section}</span>
            <div className="war-tag-stats">
              {loss.words > 0 && <span>📝 {loss.words} words lost</span>}
              {loss.skills > 0 && <span>⚡ {loss.skills} skills lost</span>}
              {loss.projects > 0 && <span>💀 {loss.projects} projects lost</span>}
              {loss.words === 0 && loss.skills === 0 && loss.projects === 0 && (
                <span>💨 {loss.total} elements dusted</span>
              )}
            </div>
          </div>
        )
      })}

      {/* Infinity stones */}
      {phase === 'dusted' && stonePositions.map((pos, i) => {
        if (!pos || collected[i]) return null
        const stone = STONES[i]
        return (
          <button key={stone.name} className="infinity-stone" style={{
            position: 'absolute', left: pos.x, top: pos.y,
            '--stone-color': stone.color, '--stone-glow': stone.glow,
          } as React.CSSProperties}
            onClick={() => collectStone(i)}
            title={`${stone.name} Stone — Click to collect!`}
          >
            <span className="stone-gem" />
            <span className="stone-label">{stone.name}</span>
          </button>
        )
      })}

      {/* Stone collection instruction */}
      {phase === 'dusted' && collectedCount < 6 && (
        <div className="thanos-stone-hint">
          💎 Scroll through the portfolio and click the <strong>glowing gems</strong> to collect all 6 Infinity Stones and restore reality early!
        </div>
      )}

      {/* HUD */}
      {(phase === 'dusted' || phase === 'restoring') && (
        <div className="thanos-hud">
          <div className="thanos-hud-inner">
            <div className="gauntlet-display">
              <span className="gauntlet-icon">🫰</span>
              <div className="gauntlet-stones">
                {STONES.map((s, i) => (
                  <span key={s.name}
                    className={`gauntlet-stone ${collected[i] ? 'collected' : ''}`}
                    style={{ background: collected[i] ? s.color : '#444', boxShadow: collected[i] ? `0 0 8px ${s.glow}` : 'none' }}
                    title={`${s.name} Stone${collected[i] ? ' ✓' : ''}`}
                  />
                ))}
              </div>
            </div>

            <div className="thanos-timer">
              <span className="timer-label">Restore in</span>
              <span className="timer-value">{timerMin}:{timerSecR.toString().padStart(2, '0')}</span>
            </div>

            {/* War stats summary */}
            <div className="thanos-war-stats">
              <span>📝 {totalWordsLost} words</span>
              {totalSkillsLost > 0 && <span>⚡ {totalSkillsLost} skills</span>}
              {totalProjectsLost > 0 && <span>💀 {totalProjectsLost} projects</span>}
            </div>

            <div className="thanos-stone-count">
              {collectedCount}/6 Stones
              {collectedCount === 6 && <span className="all-collected">✨ ALL COLLECTED!</span>}
            </div>

            {phase === 'restoring' && (
              <div className="restoring-text">🔮 Restoring reality...</div>
            )}
          </div>
        </div>
      )}

      {/* Restored celebration */}
      {phase === 'restored' && (
        <div className="thanos-restored-banner">
          <h2>🌟 Reality Restored! 🌟</h2>
          <p>{collectedCount === 6 ? 'All Infinity Stones collected — the snap is undone!' : 'Time has healed all wounds.'}</p>
        </div>
      )}
    </>
  )
}
