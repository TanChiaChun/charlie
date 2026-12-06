export interface UserData {
  dailySteps: Record<string, number>
  lastFetch: string
  stats: {
    current10kStreak: number
    current10kStreakEnd: null | string
    current10kStreakStart: null | string
    current5kStreak: number
    current5kStreakEnd: null | string
    current5kStreakStart: null | string
    dailyRank: null | number
    longest10kStreak: number
    longest10kStreakEnd: null | string
    longest10kStreakRank: null | number
    longest10kStreakStart: null | string
    longest5kStreak: number
    longest5kStreakEnd: null | string
    longest5kStreakRank: null | number
    longest5kStreakStart: null | string
    monthlyAverage: number
    monthlyRank: null | number
    weeklyAverage: number
    weeklyRank: null | number
  }
  team: string
  username: string
}
