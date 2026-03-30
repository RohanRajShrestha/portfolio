import { useState, useEffect } from 'react'
import { FaGithub, FaStar, FaCodeBranch, FaUsers } from 'react-icons/fa'
import { GoRepo } from 'react-icons/go'
import { personalInfo } from '../data/portfolioData'
import { useGitHubStats } from '../hooks/useGitHubStats'
import { useGitHubContributions } from '../hooks/useGitHubContributions'
import ContributionCalendar from './ContributionCalendar'
import './GitStats.css'

export default function GitStats() {
  const { repos, followers, stars, forks, loading } = useGitHubStats(personalInfo.github)
  const contributions = useGitHubContributions(personalInfo.github)

  // Build a theme-aware streak URL
  const [streakUrl, setStreakUrl] = useState('')

  useEffect(() => {
    function buildUrl() {
      const root = document.documentElement
      const accent = (root.style.getPropertyValue('--accent') || '#6c63ff').replace('#', '')
      const isLight = root.classList.contains('light-mode')
      const bg = isLight ? 'f5f5f7' : '0a0a0a'
      const textColor = isLight ? '333333' : 'e0e0e0'
      const theme = isLight ? 'default' : 'tokyonight'
      return `https://github-readme-streak-stats.herokuapp.com/?user=${personalInfo.github}&theme=${theme}&hide_border=true&background=${bg}&ring=${accent}&fire=${accent}&currStreakLabel=${accent}&sideLabels=${textColor}&currStreakNum=${textColor}&sideNums=${textColor}&dates=${isLight ? '666666' : '888888'}`
    }
    setStreakUrl(buildUrl())

    // Re-build when theme changes
    const observer = new MutationObserver(() => setStreakUrl(buildUrl()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    })
    return () => observer.disconnect()
  }, [])

  const statsCards = [
    { icon: FaStar, label: 'Total Stars', value: stars },
    { icon: FaCodeBranch, label: 'Total Forks', value: forks },
    { icon: FaUsers, label: 'Followers', value: followers },
    { icon: GoRepo, label: 'Repositories', value: repos },
  ]

  return (
    <section id="gitstats" className="section gitstats-section">
      <h2 className="section-title">
        Git <span>Stats</span>
      </h2>
      <p className="section-subtitle">My GitHub activity and contributions</p>

      <div className="gitstats-cards">
        {statsCards.map((card, i) => (
          <div key={i} className="gitstats-card">
            <card.icon className="gitstats-card-icon" />
            <span className="gitstats-card-value">
              {loading ? '...' : card.value.toLocaleString()}
            </span>
            <span className="gitstats-card-label">{card.label}</span>
          </div>
        ))}
      </div>

      <div className="github-calendar-wrapper">
        <h3 className="calendar-title">
          <FaGithub /> Contribution Calendar
        </h3>
        <ContributionCalendar
          days={contributions.days}
          years={contributions.years}
          loading={contributions.loading}
        />
      </div>

      <div className="github-streak">
        {streakUrl && (
          <img
            src={streakUrl}
            alt="GitHub Streak"
            loading="lazy"
          />
        )}
      </div>
    </section>
  )
}
