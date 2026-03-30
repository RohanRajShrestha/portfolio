import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import type { ContributionDay } from '../hooks/useGitHubContributions'
import './ContributionCalendar.css'

interface Props {
  days: ContributionDay[]
  years: number[]
  loading: boolean
}

interface PopupData {
  day: ContributionDay
  x: number
  y: number
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS_LABEL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// ─── RPG CONFIG ─────────────────────────────────────────
interface RpgRank {
  title: string
  emoji: string
  minXp: number
  color: string
}

const RPG_RANKS: RpgRank[] = [
  { title: 'Novice Coder', emoji: '🐣', minXp: 0, color: '#666' },
  { title: 'Code Apprentice', emoji: '⚔️', minXp: 50, color: '#47a248' },
  { title: 'Bug Slayer', emoji: '🛡️', minXp: 150, color: '#2196f3' },
  { title: 'Script Wizard', emoji: '🧙', minXp: 400, color: '#9c27b0' },
  { title: 'Code Knight', emoji: '🏰', minXp: 800, color: '#ff9800' },
  { title: 'Merge Master', emoji: '👑', minXp: 1500, color: '#f44336' },
  { title: 'Legendary Dev', emoji: '🐉', minXp: 3000, color: '#ffd700' },
]

function getRank(xp: number): RpgRank & { level: number; nextRank: RpgRank | null; progress: number } {
  let current = RPG_RANKS[0]
  let level = 1
  for (let i = RPG_RANKS.length - 1; i >= 0; i--) {
    if (xp >= RPG_RANKS[i].minXp) {
      current = RPG_RANKS[i]
      level = i + 1
      break
    }
  }
  const nextRank = level < RPG_RANKS.length ? RPG_RANKS[level] : null
  const progress = nextRank
    ? ((xp - current.minXp) / (nextRank.minXp - current.minXp)) * 100
    : 100
  return { ...current, level, nextRank, progress: Math.min(progress, 100) }
}

// RPG characters per contribution level
function getDayCharacter(day: ContributionDay): { emoji: string; label: string; xpLabel: string } {
  const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6

  if (day.count === 0 && isWeekend) return { emoji: '🏕️', label: 'Camp Rest', xpLabel: 'Resting at camp' }
  if (day.count === 0) return { emoji: '💀', label: 'Idle Day', xpLabel: 'No quests completed' }
  if (day.count <= 2) return { emoji: '🗡️', label: 'Scout Mission', xpLabel: `+${day.count} XP earned` }
  if (day.count <= 5) return { emoji: '⚔️', label: 'Dungeon Raid', xpLabel: `+${day.count} XP earned` }
  if (day.count <= 9) return { emoji: '🔥', label: 'Boss Fight', xpLabel: `+${day.count} XP earned` }
  return { emoji: '🐉', label: 'Dragon Slayer', xpLabel: `+${day.count} XP earned` }
}

function getLevelClass(level: number): string {
  return `cal-level-${level}`
}

// Contribution level to RPG rarity
function getRarityLabel(level: number): string {
  const rarities = ['Empty', 'Common', 'Uncommon', 'Rare', 'Legendary']
  return rarities[level] || 'Unknown'
}

function getRarityClass(level: number): string {
  const classes = ['rarity-empty', 'rarity-common', 'rarity-uncommon', 'rarity-rare', 'rarity-legendary']
  return classes[level] || ''
}

function isFutureDate(dateStr: string): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(dateStr + 'T00:00:00')
  return d > today
}

export default function ContributionCalendar({ days, years, loading }: Props) {
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>('all')
  const [popup, setPopup] = useState<PopupData | null>(null)
  const [popupClosing, setPopupClosing] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'months'>('grid')
  const calendarRef = useRef<HTMLDivElement>(null)

  const isMonthSelected = selectedMonth !== 'all'
  const popupRef = useRef<HTMLDivElement>(null)

  // Smooth close: animate out, then remove
  const closePopup = useCallback(() => {
    if (!popup || popupClosing) return
    setPopupClosing(true)
    setTimeout(() => { setPopup(null); setPopupClosing(false) }, 250)
  }, [popup, popupClosing])

  // Close popup on any outside click (clicking anywhere that isn't the popup itself)
  useEffect(() => {
    if (!popup) return
    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && popupRef.current.contains(e.target as Node)) return
      closePopup()
    }
    // Delay so the opening click doesn't immediately close
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClick)
    }, 10)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handleClick)
    }
  }, [popup, closePopup])

  // Filter days by year
  const yearDays = useMemo(() => {
    return days.filter((d) => new Date(d.date + 'T00:00:00').getFullYear() === selectedYear)
  }, [days, selectedYear])

  // Filter by month if selected
  const filteredDays = useMemo(() => {
    if (selectedMonth === 'all') return yearDays
    return yearDays.filter((d) => new Date(d.date + 'T00:00:00').getMonth() === selectedMonth)
  }, [yearDays, selectedMonth])

  // Period stats
  const periodStats = useMemo(() => {
    let total = 0
    let activeDays = 0
    let maxDay = 0
    let streak = 0
    let currentStreak = 0
    let idleDays = 0
    let weekendRests = 0

    const sorted = [...filteredDays].sort((a, b) => a.date.localeCompare(b.date))

    for (const day of sorted) {
      total += day.count
      if (day.count > 0) {
        activeDays++
        currentStreak++
        streak = Math.max(streak, currentStreak)
      } else {
        currentStreak = 0
        if (day.dayOfWeek === 0 || day.dayOfWeek === 6) {
          weekendRests++
        } else {
          idleDays++
        }
      }
      maxDay = Math.max(maxDay, day.count)
    }

    return { total, activeDays, maxDay, streak, totalDays: sorted.length, idleDays, weekendRests }
  }, [filteredDays])

  // RPG rank for current period
  const rank = useMemo(() => getRank(periodStats.total), [periodStats.total])

  // Build calendar grid
  const calendarGrid = useMemo(() => {
    if (filteredDays.length === 0) return []
    const sorted = [...filteredDays].sort((a, b) => a.date.localeCompare(b.date))
    const weeks: (ContributionDay | null)[][] = []
    let currentWeek: (ContributionDay | null)[] = []

    const firstDow = sorted[0].dayOfWeek
    for (let i = 0; i < firstDow; i++) currentWeek.push(null)

    for (const day of sorted) {
      if (currentWeek.length === 7) {
        weeks.push(currentWeek)
        currentWeek = []
      }
      currentWeek.push(day)
    }
    while (currentWeek.length < 7) currentWeek.push(null)
    weeks.push(currentWeek)

    return weeks
  }, [filteredDays])

  // Month labels for grid
  const monthLabels = useMemo(() => {
    if (calendarGrid.length === 0) return []
    const labels: { label: string; weekIndex: number }[] = []
    let lastMonth = -1
    calendarGrid.forEach((week, wi) => {
      for (const day of week) {
        if (day) {
          const m = new Date(day.date + 'T00:00:00').getMonth()
          if (m !== lastMonth) {
            labels.push({ label: MONTHS[m], weekIndex: wi })
            lastMonth = m
          }
          break
        }
      }
    })
    return labels
  }, [calendarGrid])

  const handleDayClick = (day: ContributionDay, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const containerRect = calendarRef.current?.getBoundingClientRect()
    if (!containerRect) return

    setPopup({
      day,
      x: rect.left - containerRect.left + rect.width / 2,
      y: rect.top - containerRect.top,
    })
  }

  // ─── Loading state ───
  if (loading) {
    return (
      <div className="contrib-calendar-wrapper">
        <div className="contrib-loading">
          <div className="rpg-loading-text">⚔️ Loading quest log...</div>
          <div className="contrib-loading-grid">
            {Array.from({ length: 52 * 7 }).map((_, i) => (
              <div key={i} className="contrib-loading-cell" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="contrib-calendar-wrapper rpg-theme" ref={calendarRef}>

      {/* ─── RPG Header / Rank Bar ─── */}
      <div className="rpg-rank-bar">
        <div className="rpg-rank-info">
          <span className="rpg-rank-emoji">{rank.emoji}</span>
          <div className="rpg-rank-details">
            <span className="rpg-rank-title" style={{ color: rank.color }}>
              Lv.{rank.level} {rank.title}
            </span>
            <span className="rpg-rank-xp">{periodStats.total.toLocaleString()} XP this period</span>
          </div>
        </div>
        <div className="rpg-xp-bar-container">
          <div className="rpg-xp-bar">
            <div
              className="rpg-xp-fill"
              style={{ width: `${rank.progress}%`, background: rank.color }}
            />
          </div>
          <span className="rpg-xp-next">
            {rank.nextRank
              ? `${rank.nextRank.minXp - periodStats.total} XP to ${rank.nextRank.emoji} ${rank.nextRank.title}`
              : '🏆 Max Rank!'}
          </span>
        </div>
      </div>

      {/* ─── RPG Quick Stats ─── */}
      <div className="rpg-quick-stats">
        <div className="rpg-stat-orb">
          <span className="rpg-orb-icon">⚔️</span>
          <span className="rpg-orb-val">{periodStats.activeDays}</span>
          <span className="rpg-orb-label">Quests</span>
        </div>
        <div className="rpg-stat-orb">
          <span className="rpg-orb-icon">🔥</span>
          <span className="rpg-orb-val">{periodStats.streak}</span>
          <span className="rpg-orb-label">Best Streak</span>
        </div>
        <div className="rpg-stat-orb">
          <span className="rpg-orb-icon">🐉</span>
          <span className="rpg-orb-val">{periodStats.maxDay}</span>
          <span className="rpg-orb-label">Best Day</span>
        </div>
        <div className="rpg-stat-orb">
          <span className="rpg-orb-icon">💀</span>
          <span className="rpg-orb-val">{periodStats.idleDays}</span>
          <span className="rpg-orb-label">Idle Days</span>
        </div>
        <div className="rpg-stat-orb">
          <span className="rpg-orb-icon">🏕️</span>
          <span className="rpg-orb-val">{periodStats.weekendRests}</span>
          <span className="rpg-orb-label">Camp Rests</span>
        </div>
      </div>

      {/* ─── Controls ─── */}
      <div className="contrib-controls">
        <div className="contrib-filters">
          <div className="contrib-year-selector">
            {years.map((year) => (
              <button
                key={year}
                className={`contrib-year-btn ${year === selectedYear ? 'active' : ''}`}
                onClick={() => { setSelectedYear(year); setSelectedMonth('all'); setPopup(null) }}
              >
                ⚔ {year}
              </button>
            ))}
          </div>

          <div className="contrib-month-selector">
            <button
              className={`contrib-month-btn ${selectedMonth === 'all' ? 'active' : ''}`}
              onClick={() => { setSelectedMonth('all'); setPopup(null) }}
            >
              📜 All Year
            </button>
            {MONTHS.map((m, i) => (
              <button
                key={m}
                className={`contrib-month-btn ${selectedMonth === i ? 'active' : ''}`}
                onClick={() => { setSelectedMonth(i); setPopup(null) }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="contrib-view-toggle">
          <button
            className={`contrib-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            🗺️ Map
          </button>
          <button
            className={`contrib-view-btn ${viewMode === 'months' ? 'active' : ''}`}
            onClick={() => setViewMode('months')}
          >
            📅 Calendar
          </button>
        </div>
      </div>

      {/* ─── Grid View ─── */}
      {viewMode === 'grid' && (
        <div className={`contrib-grid-view ${isMonthSelected ? 'month-expanded' : ''}`}>
          {/* Month labels (only for full year) */}
          {!isMonthSelected && (
            <div className="contrib-month-labels">
              <div className="contrib-day-labels-spacer" />
              {monthLabels.map((ml, i) => (
                <span key={i} className="contrib-month-label" style={{ left: `${36 + ml.weekIndex * 18}px` }}>
                  {ml.label}
                </span>
              ))}
            </div>
          )}

          {isMonthSelected && (
            <div className="month-expanded-header">
              <h4>🗺️ {MONTHS[selectedMonth as number]} {selectedYear} — Quest Map</h4>
              <span className="month-expanded-total">
                {periodStats.total} XP ({periodStats.activeDays}/{periodStats.totalDays} quests)
              </span>
            </div>
          )}

          <div className="contrib-grid-container">
            {/* Day-of-week labels */}
            <div className={`contrib-day-labels ${isMonthSelected ? 'expanded-labels' : ''}`}>
              {DAYS_LABEL.map((d, i) => (
                <span key={i} className="contrib-day-label">
                  {isMonthSelected ? d : (i % 2 === 1 ? d : '')}
                </span>
              ))}
            </div>

            {/* The grid */}
            <div className={`contrib-grid ${isMonthSelected ? 'grid-expanded' : ''}`}>
              {calendarGrid.map((week, wi) => (
                <div key={wi} className={`contrib-week ${isMonthSelected ? 'week-expanded' : ''}`}>
                  {week.map((day, di) => {
                    if (!day) {
                      return <div key={di} className={`contrib-cell contrib-empty ${isMonthSelected ? 'cell-expanded' : ''}`} />
                    }

                    const future = isFutureDate(day.date)
                    const char = getDayCharacter(day)

                    if (future) {
                      return (
                        <div
                          key={di}
                          className={`contrib-cell cal-locked ${isMonthSelected ? 'cell-expanded' : ''}`}
                          title={`${day.date}: 🔒 Locked — Level not yet reached`}
                          onClick={(e) => handleDayClick(day, e)}
                        >
                          {isMonthSelected ? (
                            <>
                              <span className="cell-date">{new Date(day.date + 'T00:00:00').getDate()}</span>
                              <span className="cell-char">🔒</span>
                              <span className="cell-xp locked-label">Locked</span>
                            </>
                          ) : (
                            <span className="contrib-cell-emoji locked-emoji">🔒</span>
                          )}
                        </div>
                      )
                    }

                    return (
                      <div
                        key={di}
                        className={`contrib-cell ${getLevelClass(day.level)} ${isMonthSelected ? 'cell-expanded' : ''} ${getRarityClass(day.level)}`}
                        onClick={(e) => handleDayClick(day, e)}
                        title={`${day.date}: ${day.count} XP`}
                      >
                        {isMonthSelected ? (
                          <>
                            <span className="cell-date">{new Date(day.date + 'T00:00:00').getDate()}</span>
                            <span className="cell-char">{char.emoji}</span>
                            <span className="cell-xp">{day.count > 0 ? `+${day.count}` : ''}</span>
                          </>
                        ) : (
                          day.count > 0 && <span className="contrib-cell-emoji">{char.emoji}</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="contrib-legend">
            <span className="contrib-legend-label">Empty</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <div key={level} className={`contrib-legend-cell ${getLevelClass(level)}`}>
                <span className="legend-rarity">{getRarityLabel(level)}</span>
              </div>
            ))}
            <span className="contrib-legend-label">Legendary</span>
            <div className="contrib-emoji-legend">
              <span>💀 Idle</span>
              <span>🏕️ Camp</span>
              <span>🗡️ Scout</span>
              <span>⚔️ Raid</span>
              <span>🔥 Boss</span>
              <span>🐉 Dragon</span>
            </div>
          </div>
        </div>
      )}

      {/* ─── Months (Calendar) View ─── */}
      {viewMode === 'months' && (
        <div className={`contrib-months-view ${isMonthSelected ? 'single-month' : ''}`}>
          {MONTHS.map((month, monthIndex) => {
            // When a month is selected, only show that month
            if (isMonthSelected && monthIndex !== selectedMonth) return null

            const monthDays = yearDays.filter(
              (d) => new Date(d.date + 'T00:00:00').getMonth() === monthIndex
            )
            if (monthDays.length === 0) return null

            const monthTotal = monthDays.reduce((s, d) => s + d.count, 0)
            const monthActive = monthDays.filter((d) => d.count > 0).length
            const monthMax = Math.max(...monthDays.map((d) => d.count), 0)
            const monthRank = getRank(monthTotal)

            // Build proper calendar grid for the month (with weekday alignment)
            const sortedMonthDays = [...monthDays].sort((a, b) => a.date.localeCompare(b.date))
            const firstDow = sortedMonthDays[0]?.dayOfWeek ?? 0
            const paddedDays: (ContributionDay | null)[] = []
            for (let i = 0; i < firstDow; i++) paddedDays.push(null)
            paddedDays.push(...sortedMonthDays)

            return (
              <div key={monthIndex} className={`contrib-month-card ${isMonthSelected ? 'card-expanded' : ''}`}>
                <div className="contrib-month-card-header">
                  <div className="month-card-title-row">
                    <h4>{month} {selectedYear}</h4>
                    <span className="month-rank-badge" style={{ background: monthRank.color }}>
                      {monthRank.emoji} {monthRank.title}
                    </span>
                  </div>
                  <span className="contrib-month-card-total">{monthTotal} XP</span>
                </div>

                <div className="contrib-month-card-stats">
                  <span>⚔️ {monthActive} quests</span>
                  <span>🐉 Best: {monthMax}</span>
                  <span>🔥 {((monthActive / monthDays.length) * 100).toFixed(0)}% hit rate</span>
                </div>

                {/* Weekday headers */}
                <div className="month-weekday-headers">
                  {DAYS_LABEL.map((d) => (
                    <span key={d} className="month-weekday">{d}</span>
                  ))}
                </div>

                <div className="contrib-month-card-grid">
                  {paddedDays.map((day, i) => {
                    if (!day) {
                      return <div key={i} className="contrib-month-day contrib-month-empty" />
                    }

                    const future = isFutureDate(day.date)
                    const char = getDayCharacter(day)

                    if (future) {
                      return (
                        <div
                          key={i}
                          className="contrib-month-day cal-locked"
                          title={`${day.date}: 🔒 Locked`}
                          onClick={(e) => handleDayClick(day, e)}
                        >
                          <span className="contrib-month-day-num">
                            {new Date(day.date + 'T00:00:00').getDate()}
                          </span>
                          <span className="contrib-month-day-emoji">🔒</span>
                          <span className="contrib-month-day-xp locked-label">Locked</span>
                        </div>
                      )
                    }

                    return (
                      <div
                        key={i}
                        className={`contrib-month-day ${getLevelClass(day.level)} ${getRarityClass(day.level)}`}
                        onClick={(e) => handleDayClick(day, e)}
                        title={`${day.date}: ${day.count} XP — ${char.label}`}
                      >
                        <span className="contrib-month-day-num">
                          {new Date(day.date + 'T00:00:00').getDate()}
                        </span>
                        <span className="contrib-month-day-emoji">{char.emoji}</span>
                        {day.count > 0 && (
                          <span className="contrib-month-day-xp">+{day.count}</span>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Month progress bar */}
                <div className="month-progress-bar">
                  <div className="month-progress-track">
                    <div
                      className="month-progress-fill"
                      style={{
                        width: `${(monthActive / monthDays.length) * 100}%`,
                        background: monthRank.color,
                      }}
                    />
                  </div>
                  <span className="month-progress-label">
                    {monthActive}/{monthDays.length} days active
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ─── RPG Popup ─── */}
      {popup && (() => {
        const future = isFutureDate(popup.day.date)
        const char = getDayCharacter(popup.day)
        return (
          <div
            ref={popupRef}
            className={`contrib-popup ${future ? 'locked-popup' : `${getRarityClass(popup.day.level)}-popup`} ${popupClosing ? 'popup-closing' : ''}`}
            style={{ left: `${popup.x}px`, top: `${popup.y - 10}px` }}
          >
            {future ? (
              <>
                <div className="popup-rarity-tag">🔒 Locked</div>
                <div className="contrib-popup-emoji">🔒</div>
                <div className="popup-quest-name">Uncharted Territory</div>
                <div className="contrib-popup-count">??? XP</div>
                <div className="contrib-popup-date">
                  {new Date(popup.day.date + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div className="popup-quest-status">This quest hasn't begun yet...</div>
              </>
            ) : (
              <>
                <div className="popup-rarity-tag">{getRarityLabel(popup.day.level)}</div>
                <div className="contrib-popup-emoji">{char.emoji}</div>
                <div className="popup-quest-name">{char.label}</div>
                <div className="contrib-popup-count">
                  {popup.day.count > 0 ? `+${popup.day.count} XP` : 'No XP'}
                </div>
                <div className="contrib-popup-date">
                  {new Date(popup.day.date + 'T00:00:00').toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div className="popup-quest-status">{char.xpLabel}</div>
              </>
            )}
            <button className="contrib-popup-close" onClick={closePopup}>×</button>
          </div>
        )
      })()}
    </div>
  )
}
