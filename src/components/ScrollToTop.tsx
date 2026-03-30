import { useState, useEffect } from 'react'
import { FaArrowUp } from 'react-icons/fa'
import { smoothScrollTo } from '../utils/smoothScroll'
import './ScrollToTop.css'

export default function ScrollToTop() {
  const [visible, setVisible] = useState<boolean>(false)

  useEffect(() => {
    const onScroll = (): void => {
      setVisible(window.scrollY > 400)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleClick = (): void => {
    smoothScrollTo('#home', 800, 0)
  }

  return (
    <button
      className={`scroll-to-top ${visible ? 'visible' : ''}`}
      onClick={handleClick}
      aria-label="Scroll to top"
    >
      <FaArrowUp />
    </button>
  )
}
