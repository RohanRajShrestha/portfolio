import { useState, useEffect } from 'react'

interface GitHubStats {
  repos: number
  followers: number
  stars: number
  forks: number
  loading: boolean
  error: string | null
}

interface GitHubUser {
  public_repos: number
  followers: number
}

interface GitHubRepo {
  stargazers_count: number
  forks_count: number
}

/**
 * Fetches real GitHub stats for a user from the public GitHub API.
 */
export function useGitHubStats(username: string): GitHubStats {
  const [stats, setStats] = useState<GitHubStats>({
    repos: 0,
    followers: 0,
    stars: 0,
    forks: 0,
    loading: true,
    error: null,
  })

  useEffect(() => {
    if (!username) return

    const controller = new AbortController()

    async function fetchStats() {
      try {
        // 1. Fetch user profile (gives us followers + public_repos count)
        const userRes = await fetch(`https://api.github.com/users/${username}`, {
          signal: controller.signal,
        })
        if (!userRes.ok) throw new Error(`GitHub API error: ${userRes.status}`)
        const userData: GitHubUser = await userRes.json()

        // 2. Fetch all public repos (paginated, up to 100 per page)
        let allRepos: GitHubRepo[] = []
        let page = 1
        let hasMore = true

        while (hasMore) {
          const reposRes = await fetch(
            `https://api.github.com/users/${username}/repos?per_page=100&page=${page}&type=owner`,
            { signal: controller.signal }
          )
          if (!reposRes.ok) break
          const repos: GitHubRepo[] = await reposRes.json()
          allRepos = allRepos.concat(repos)
          hasMore = repos.length === 100
          page++
        }

        // 3. Sum up stars and forks across all repos
        let totalStars = 0
        let totalForks = 0
        for (const repo of allRepos) {
          totalStars += repo.stargazers_count || 0
          totalForks += repo.forks_count || 0
        }

        setStats({
          repos: userData.public_repos || allRepos.length,
          followers: userData.followers || 0,
          stars: totalStars,
          forks: totalForks,
          loading: false,
          error: null,
        })
      } catch (err: unknown) {
        const error = err as Error
        if (error.name !== 'AbortError') {
          setStats((prev) => ({ ...prev, loading: false, error: error.message }))
        }
      }
    }

    fetchStats()
    return () => controller.abort()
  }, [username])

  return stats
}
