import { useState, useEffect, useMemo } from 'react'
import './VisitorBadges.css'

// Unique avatar colors (Google Docs style)
const AVATAR_COLORS = [
  '#ea4335', '#4285f4', '#34a853', '#fbbc05', '#ff6d01',
  '#46bdc6', '#7b1fa2', '#c2185b', '#00897b', '#5c6bc0',
  '#8d6e63', '#f06292', '#26a69a', '#ef5350', '#42a5f5',
  '#66bb6a', '#ffa726', '#ab47bc', '#ec407a', '#29b6f6',
]

// Generate a stable pseudo-random avatar from a seed number
function generateAvatar(seed: number) {
  const color = AVATAR_COLORS[seed % AVATAR_COLORS.length]
  // Emoji set for unique visitor icons
  const icons = [
    '🦊', '🐼', '🦁', '🐸', '🦉', '🐙', '🦋', '🐳',
    '🦄', '🐺', '🦖', '🐧', '🦜', '🐝', '🦀', '🐬',
    '🦈', '🐨', '🦩', '🐹',
  ]
  const icon = icons[seed % icons.length]
  return { color, icon }
}

// Shared hook for visitor count logic
function useVisitorCount() {
  const [visitorCount, setVisitorCount] = useState<number>(0)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const host = window.location.hostname.replace(/[^a-zA-Z0-9]/g, '-')
    const namespace = `portfolio-${host}`
    const key = 'unique-visitors'
    const alreadyCounted = localStorage.getItem(`${namespace}_counted`) === 'true'

    async function fetchCount() {
      try {
        if (alreadyCounted) {
          const res = await fetch(`https://api.counterapi.dev/v1/${namespace}/${key}/up`)
          if (res.ok) {
            const data = await res.json()
            setVisitorCount(data.count ?? 1)
          } else {
            fallbackRead()
          }
        } else {
          const res = await fetch(`https://api.counterapi.dev/v1/${namespace}/${key}/up`)
          if (res.ok) {
            const data = await res.json()
            setVisitorCount(data.count ?? 1)
            localStorage.setItem(`${namespace}_counted`, 'true')
          } else {
            fallbackIncrement()
          }
        }
      } catch {
        if (alreadyCounted) {
          fallbackRead()
        } else {
          fallbackIncrement()
        }
      } finally {
        setLoaded(true)
      }
    }

    function fallbackRead() {
      const stored = localStorage.getItem(`${namespace}_count`)
      setVisitorCount(stored ? parseInt(stored, 10) : 1)
    }

    function fallbackIncrement() {
      const stored = localStorage.getItem(`${namespace}_count`)
      const count = stored ? parseInt(stored, 10) + 1 : 1
      localStorage.setItem(`${namespace}_count`, String(count))
      localStorage.setItem(`${namespace}_counted`, 'true')
      setVisitorCount(count)
    }

    fetchCount()
  }, [])

  return { visitorCount, loaded }
}

interface VisitorBadgesProps {
  compact?: boolean
}

export default function VisitorBadges({ compact = false }: VisitorBadgesProps) {
  const { visitorCount, loaded } = useVisitorCount()

  const MAX_VISIBLE = compact ? 2 : 15
  const displayCount = Math.min(visitorCount, MAX_VISIBLE)
  const overflow = visitorCount > MAX_VISIBLE ? visitorCount - MAX_VISIBLE : 0

  const avatars = useMemo(() => {
    return Array.from({ length: displayCount }, (_, i) => {
      const seed = visitorCount - displayCount + i
      return generateAvatar(seed)
    })
  }, [displayCount, visitorCount])

  if (!loaded) return null

  if (compact) {
    return (
      <div className="visitor-badges-compact">
        <div className="visitor-avatars-compact">
          {avatars.map((avatar, i) => (
            <div
              key={i}
              className="visitor-avatar-compact"
              style={{
                backgroundColor: avatar.color,
                zIndex: MAX_VISIBLE - i,
              }}
              title={`Visitor #${visitorCount - displayCount + i + 1}`}
            >
              <span className="visitor-avatar-icon-compact">{avatar.icon}</span>
            </div>
          ))}
          {overflow > 0 && (
            <div className="visitor-overflow-compact" title={`${visitorCount} total visitors`}>
              +{overflow}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="visitor-badges">
      <div className="visitor-avatars">
        {avatars.map((avatar, i) => (
          <div
            key={i}
            className="visitor-avatar"
            style={{
              backgroundColor: avatar.color,
              zIndex: MAX_VISIBLE - i,
            }}
            title={`Visitor #${visitorCount - displayCount + i + 1}`}
          >
            <span className="visitor-avatar-icon">{avatar.icon}</span>
          </div>
        ))}
        {overflow > 0 && (
          <div className="visitor-overflow" title={`${visitorCount} total visitors`}>
            +{overflow}
          </div>
        )}
      </div>
      <span className="visitor-count-label">
        {visitorCount.toLocaleString()} visitor{visitorCount !== 1 ? 's' : ''}
      </span>
    </div>
  )
}
