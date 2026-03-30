import { useState, useEffect, useRef } from 'react'
import { FaBars, FaTimes, FaCar } from 'react-icons/fa'
import { GiFingersCrossed } from 'react-icons/gi'
import { smoothScrollTo } from '../utils/smoothScroll'
import { useFeatureMode } from '../contexts/FeatureModeContext'
import ThemePicker from './ThemePicker'
import VisitorBadges from './VisitorBadges'
import './Navbar.css'

interface NavLink {
  name: string
  href: string
}

const navLinks: NavLink[] = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Projects', href: '#projects' },
  { name: 'Git Stats', href: '#gitstats' },
  { name: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState<boolean>(false)
  const [menuOpen, setMenuOpen] = useState<boolean>(false)
  const [activeSection, setActiveSection] = useState<string>('home')
  const navRef = useRef<HTMLElement>(null)
  const { mode, activate, deactivate } = useFeatureMode()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Track active section using scroll position (more reliable than IntersectionObserver)
  useEffect(() => {
    const handleScroll = () => {
      const offset = 120
      let current = 'home'
      for (const link of navLinks) {
        const section = document.querySelector(link.href)
        if (section) {
          const rect = section.getBoundingClientRect()
          if (rect.top <= offset) {
            current = link.href.slice(1)
          }
        }
      }
      setActiveSection(current)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    // Use timeout so the toggle click doesn't immediately close
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleOutsideClick)
    }, 10)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [menuOpen])

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) setMenuOpen(false)
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [menuOpen])

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string): void => {
    e.preventDefault()
    setMenuOpen(false)
    smoothScrollTo(href)
  }

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} ref={navRef}>
      {/* Mobile overlay backdrop */}
      {menuOpen && <div className="nav-overlay" onClick={() => setMenuOpen(false)} />}

      <div className="nav-container">
        <a href="#home" className="nav-logo" onClick={(e) => handleClick(e, '#home')}>
          &lt;Dev /&gt;
        </a>

        <ul className={`nav-links ${menuOpen ? 'active' : ''}`}>
          {/* Close button inside mobile menu */}
          <li className="nav-close-wrapper">
            <button className="nav-close-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <FaTimes />
            </button>
          </li>
          {navLinks.map((link) => (
            <li key={link.name}>
              <a
                href={link.href}
                className={activeSection === link.href.slice(1) ? 'active' : ''}
                onClick={(e) => handleClick(e, link.href)}
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          {mode !== 'car' && <VisitorBadges compact />}

          {/* Feature toggle buttons */}
          <button
            className={`nav-feature-btn ${mode === 'car' ? 'feature-active' : ''}`}
            onClick={() => {
              if (mode === 'car') deactivate()
              else if (mode === 'none') activate('car')
            }}
            disabled={mode !== 'none' && mode !== 'car'}
            title={mode === 'car' ? 'Exit car mode (or press Esc)' : 'Drive a car around!'}
            aria-label="Toggle car mode"
          >
            <FaCar />
          </button>
          <button
            className={`nav-feature-btn thanos-btn ${mode === 'thanos' ? 'feature-active' : ''}`}
            onClick={() => {
              if (mode === 'none') activate('thanos')
            }}
            disabled={mode !== 'none'}
            title={mode === 'thanos' ? 'Snap in progress...' : 'Thanos Snap!'}
            aria-label="Toggle Thanos snap"
          >
            <GiFingersCrossed />
          </button>

          <ThemePicker />
          <button
            className="nav-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            <FaBars />
          </button>
        </div>
      </div>
    </nav>
  )
}
