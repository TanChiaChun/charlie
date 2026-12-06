export interface LeaderboardData {
  daily: Record<string, DailyLeaderboardRecord[]>
  lastFetch: string
  monthly: PeriodLeaderboardRecord[]
  monthlyTeams: TeamLeaderboardRecord[]
  streaks10k: StreakLeaderboardRecord[]
  streaks5k: StreakLeaderboardRecord[]
  weekly: Record<string, PeriodLeaderboardRecord[]>
}

export interface LeaderboardRecord {
  name: string
  rank: number
  value: number
}

interface DailyLeaderboardRecord {
  rank: number
  steps: number
  username: string
}

interface PeriodLeaderboardRecord {
  averageSteps: number
  rank: number
  username: string
}

interface StreakLeaderboardRecord {
  days: number
  rank: number
  username: string
}

interface TeamLeaderboardRecord {
  averageSteps: number
  rank: number
  team: string
}
