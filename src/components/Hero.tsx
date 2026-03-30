import { useEffect, useState, useRef } from 'react'
import { FaGithub, FaLinkedin, FaTwitter, FaArrowDown } from 'react-icons/fa'
import { personalInfo } from '../data/portfolioData'
import { smoothScrollTo } from '../utils/smoothScroll'
import './Hero.css'

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState<number>(0)
  const [text, setText] = useState<string>('')
  const [isDeleting, setIsDeleting] = useState<boolean>(false)
  const [socialsDetached, setSocialsDetached] = useState(false)
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const currentRole = personalInfo.roles[roleIndex]
    const speed = isDeleting ? 40 : 80

    if (!isDeleting && text === currentRole) {
      setTimeout(() => setIsDeleting(true), 2000)
      return
    }

    if (isDeleting && text === '') {
      setIsDeleting(false)
      setRoleIndex((prev) => (prev + 1) % personalInfo.roles.length)
      return
    }

    const timer = setTimeout(() => {
      setText(
        isDeleting
          ? currentRole.substring(0, text.length - 1)
          : currentRole.substring(0, text.length + 1)
      )
    }, speed)

    return () => clearTimeout(timer)
  }, [text, isDeleting, roleIndex])

  // Detach socials when hero section scrolls out of view
  useEffect(() => {
    const onScroll = () => {
      if (!heroRef.current) return
      const heroBottom = heroRef.current.getBoundingClientRect().bottom
      setSocialsDetached(heroBottom < 100)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const currentRole = personalInfo.roles[roleIndex]
    const speed = isDeleting ? 40 : 80

    if (!isDeleting && text === currentRole) {
      setTimeout(() => setIsDeleting(true), 2000)
      return
    }

    if (isDeleting && text === '') {
      setIsDeleting(false)
      setRoleIndex((prev) => (prev + 1) % personalInfo.roles.length)
      return
    }

    const timer = setTimeout(() => {
      setText(
        isDeleting
          ? currentRole.substring(0, text.length - 1)
          : currentRole.substring(0, text.length + 1)
      )
    }, speed)

    return () => clearTimeout(timer)
  }, [text, isDeleting, roleIndex])

  return (
    <section id="home" className="hero-section" ref={heroRef}>
      <div className="hero-bg">
        <div className="hero-gradient" />
        <div className="hero-grid" />
      </div>

      <div className="hero-content">
        <p className="hero-greeting">Hello, I'm</p>
        <h1 className="hero-name">{personalInfo.name}</h1>
        <div className="hero-role">
          <span className="role-text">{text}</span>
          <span className="cursor">|</span>
        </div>
        <p className="hero-tagline">{personalInfo.tagline}</p>

        <div className="hero-actions">
          <a href="#projects" className="btn-primary" onClick={(e) => {
            e.preventDefault()
            smoothScrollTo('#projects')
          }}>
            View My Work
          </a>
          <a href="#contact" className="btn-outline" onClick={(e) => {
            e.preventDefault()
            smoothScrollTo('#contact')
          }}>
            Get In Touch
          </a>
        </div>

        <div className={`hero-socials ${socialsDetached ? 'detached' : ''}`}>
          <a href={`https://github.com/${personalInfo.github}`} target="_blank" rel="noreferrer" aria-label="GitHub">
            <FaGithub />
          </a>
          <a href={`https://linkedin.com/in/${personalInfo.linkedin}`} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <FaLinkedin />
          </a>
          <a href={`https://twitter.com/${personalInfo.twitter}`} target="_blank" rel="noreferrer" aria-label="Twitter">
            <FaTwitter />
          </a>
        </div>
      </div>

      <a href="#about" className="scroll-indicator" onClick={(e) => {
        e.preventDefault()
        smoothScrollTo('#about')
      }}>
        <FaArrowDown />
      </a>
    </section>
  )
}
