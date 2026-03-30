import { FaGithub, FaLinkedin, FaTwitter, FaHeart } from 'react-icons/fa'
import { personalInfo } from '../data/portfolioData'
import { smoothScrollTo } from '../utils/smoothScroll'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <a href="#home" className="footer-logo" onClick={(e) => {
          e.preventDefault()
          smoothScrollTo('#home')
        }}>
          &lt;Dev /&gt;
        </a>

        <div className="footer-socials">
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

        <p className="footer-text">
          ST 2060 <FaHeart className="footer-heart" /> 13
        </p>

        <p className="footer-copy">
          &copy; {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
