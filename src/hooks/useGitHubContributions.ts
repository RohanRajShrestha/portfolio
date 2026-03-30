import { useState, useEffect } from 'react'

export interface ContributionDay {
  date: string       // YYYY-MM-DD
  count: number
  level: 0 | 1 | 2 | 3 | 4
  dayOfWeek: number  // 0=Sun ... 6=Sat
}

export interface ContributionData {
  days: ContributionDay[]
  years: number[]
  totalContributions: number
  loading: boolean
  error: string | null
}

/**
 * Fetches GitHub contribution data using the GitHub contributions API proxy.
 * Falls back to generating sample data structure from the GitHub events API.
 */
export function useGitHubContributions(username: string): ContributionData {
  const [data, setData] = useState<ContributionData>({
    days: [],
    years: [],
    totalContributions: 0,
    loading: true,
    error: null,
  })

  useEffect(() => {
    if (!username) return

    const controller = new AbortController()

    async function fetchContributions() {
      try {
        // Use the GitHub contributions calendar scraper API
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${username}?y=all`,
          { signal: controller.signal }
        )

        if (!res.ok) throw new Error(`Contributions API error: ${res.status}`)

        const json = await res.json()

        // The API returns { total: {year: count}, contributions: [{date, count, level}...] }
        const contributions: ContributionDay[] = (json.contributions || []).map(
          (c: { date: string; count: number; level: number }) => ({
            date: c.date,
            count: c.count,
            level: Math.min(c.level, 4) as 0 | 1 | 2 | 3 | 4,
            dayOfWeek: new Date(c.date + 'T00:00:00').getDay(),
          })
        )

        // Extract unique years
        const yearSet = new Set<number>()
        let total = 0
        for (const day of contributions) {
          yearSet.add(new Date(day.date + 'T00:00:00').getFullYear())
          total += day.count
        }

        const years = Array.from(yearSet).sort((a, b) => b - a)

        setData({
          days: contributions,
          years,
          totalContributions: total,
          loading: false,
          error: null,
        })
      } catch (err: unknown) {
        const error = err as Error
        if (error.name !== 'AbortError') {
          setData((prev) => ({ ...prev, loading: false, error: error.message }))
        }
      }
    }

    fetchContributions()
    return () => controller.abort()
  }, [username])

  return data
}
