<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed, onMounted, ref } from 'vue'

import type { LeaderboardData } from '@/types/leaderboard'

import LeaderboardItem from '@/components/LeaderboardItem.vue'
import PageHeader from '@/components/PageHeader.vue'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const periodTitles = {
  daily: 'Daily',
  monthly: 'November',
  streaks: 'Streak',
  weekly: 'Weekly',
}

const status = ref<'error' | 'pending' | 'success'>('pending')
const leaderboardData = ref<LeaderboardData | null>(null)
const selectedPeriod = ref<'daily' | 'monthly' | 'streaks' | 'weekly'>('daily')
const monthlyView = ref<'individual' | 'team'>('individual')
const streakView = ref<'10k' | '5k'>('5k')

const lastUpdated = computed(() =>
  leaderboardData.value?.lastFetch
    ? new Date(leaderboardData.value.lastFetch)
    : undefined,
)
const weekStartDates = computed(() =>
  Object.keys(leaderboardData.value?.weekly ?? {})
    .filter((date) => (leaderboardData.value?.weekly[date]?.length ?? 0) > 0)
    .sort(),
)
const selectedWeek = ref<string>()
const selectedDateString = computed(() => {
  switch (selectedPeriod.value) {
    case 'daily':
      const data = leaderboardData.value?.[selectedPeriod.value] ?? {}
      const dates = Object.keys(data).sort().reverse()

      return dates.find(
        (date) => data[date] !== undefined && data[date]?.length > 0,
      )

    case 'monthly':

    case 'streaks':
      return leaderboardData.value?.lastFetch.slice(0, 10)
    case 'weekly':
      return selectedWeek.value

    default:
      return undefined
  }
})
const selectedDate = computed(() =>
  selectedDateString.value ? new Date(selectedDateString.value) : undefined,
)
const formattedSelectedDate = computed(() => {
  const formatDate = (date: Date): string =>
    date.toLocaleDateString('en-SG', { day: 'numeric', month: 'short' })

  if (!selectedDate.value) {
    return ''
  }

  switch (selectedPeriod.value) {
    case 'daily':
      return formatDate(selectedDate.value)

    case 'monthly': {
      if (!lastUpdated.value) {
        return ''
      }
      const monthStartDate = new Date(2026, 10, 1)
      const monthEndDate =
        lastUpdated.value < new Date(2026, 10, 30)
          ? lastUpdated.value
          : new Date(2026, 10, 30)
      return `${formatDate(monthStartDate)} - ${formatDate(monthEndDate)}`
    }

    case 'streaks': {
      const minDate = new Date(2026, 9, 12)
      return `${formatDate(minDate)} - ${formatDate(selectedDate.value)}`
    }

    case 'weekly': {
      if (!lastUpdated.value) {
        return ''
      }
      const weekFullEndDate = new Date(selectedDate.value)
      weekFullEndDate.setDate(weekFullEndDate.getDate() + 6)
      const weekEndDate =
        weekFullEndDate < lastUpdated.value
          ? weekFullEndDate
          : lastUpdated.value
      return `${formatDate(selectedDate.value)} - ${formatDate(weekEndDate)}`
    }

    default:
      return ''
  }
})
const leaderboardUnit = computed(() => {
  switch (selectedPeriod.value) {
    case 'daily':
      return 'steps'

    case 'monthly':
    case 'weekly':
      return 'steps/day'

    case 'streaks':
      return 'days'

    default:
      return undefined
  }
})
const canNavigatePrevious = computed(
  () => weekStartDates.value.indexOf(selectedWeek.value ?? '') > 0,
)
const canNavigateNext = computed(
  () =>
    weekStartDates.value.indexOf(selectedWeek.value ?? '') <
    weekStartDates.value.length - 1,
)
const latestRecords = computed(() => {
  switch (selectedPeriod.value) {
    case 'daily': {
      if (!selectedDateString.value) {
        return undefined
      }
      const dailyRecords =
        leaderboardData.value?.daily[selectedDateString.value]
      return dailyRecords?.map(({ rank, steps, username }) => ({
        name: username,
        rank,
        value: steps,
      }))
    }

    case 'monthly': {
      switch (monthlyView.value) {
        case 'individual': {
          const monthlyRecords = leaderboardData.value?.monthly
          return monthlyRecords?.map(({ averageSteps, rank, username }) => ({
            name: username,
            rank,
            value: Math.floor(averageSteps),
          }))
        }

        case 'team': {
          const monthlyTeamRecords = leaderboardData.value?.monthlyTeams
          return monthlyTeamRecords?.map(({ averageSteps, rank, team }) => ({
            name: team,
            rank,
            value: Math.floor(averageSteps),
          }))
        }
      }
    }

    case 'streaks': {
      const streaksRecords =
        streakView.value === '5k'
          ? leaderboardData.value?.streaks5k
          : leaderboardData.value?.streaks10k
      return streaksRecords?.map(({ days, rank, username }) => ({
        name: username,
        rank,
        value: days,
      }))
    }

    case 'weekly': {
      if (!selectedDateString.value) {
        return undefined
      }
      const weeklyRecords =
        leaderboardData.value?.weekly[selectedDateString.value]
      return weeklyRecords?.map(({ averageSteps, rank, username }) => ({
        name: username,
        rank,
        value: Math.floor(averageSteps),
      }))
    }

    default:
      return undefined
  }
})
const maxValue = computed(() => latestRecords.value?.at(0)?.value ?? 1)

function navigateWeek(direction: -1 | 1): void {
  if (!selectedWeek.value) {
    return
  }

  const index = weekStartDates.value.indexOf(selectedWeek.value)
  const nextIndex = index + direction

  selectedWeek.value = weekStartDates.value.at(nextIndex)
}

onMounted(async () => {
  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}leaderboard.json`,
      {
        cache: 'no-store',
      },
    )
    if (!response.ok) {
      throw new Error(`Failed to fetch leaderboard data: ${response.status}`)
    }

    leaderboardData.value = await response.json()
    selectedWeek.value = weekStartDates.value.at(-1)
    status.value = 'success'
  } catch {
    status.value = 'error'
  }
})
</script>

<template>
  <div v-if="status === 'pending'">Loading...</div>
  <div v-else-if="status === 'error'">Failed to load leaderboard data.</div>
  <div v-else class="space-y-5">
    <PageHeader title="Leaderboard" :last-updated />

    <Tabs v-model="selectedPeriod">
      <TabsList class="w-full">
        <TabsTrigger value="daily">Daily</TabsTrigger>
        <TabsTrigger value="weekly">Weekly</TabsTrigger>
        <TabsTrigger value="monthly">November</TabsTrigger>
        <TabsTrigger value="streaks">Streaks</TabsTrigger>
      </TabsList>
    </Tabs>

    <Tabs v-if="selectedPeriod === 'monthly'" v-model="monthlyView">
      <TabsList class="h-8 w-full">
        <TabsTrigger class="text-xs" value="individual">Individual</TabsTrigger>
        <TabsTrigger class="text-xs" value="team">Team</TabsTrigger>
      </TabsList>
    </Tabs>
    <Tabs v-if="selectedPeriod === 'streaks'" v-model="streakView">
      <TabsList class="h-8 w-full">
        <TabsTrigger class="text-xs" value="5k">5K</TabsTrigger>
        <TabsTrigger class="text-xs" value="10k">10K Weekday</TabsTrigger>
      </TabsList>
    </Tabs>

    <div class="mx-auto max-w-xl space-y-4">
      <div class="space-y-2">
        <div class="flex items-baseline justify-between gap-2">
          <div class="flex items-baseline gap-2">
            <h2 class="font-semibold sm:text-lg">
              {{ periodTitles[selectedPeriod] }}
            </h2>
            <span class="text-muted-foreground text-sm sm:text-base"
              >({{ formattedSelectedDate }})</span
            >
          </div>

          <span class="text-muted-foreground text-xs sm:text-sm">{{
            leaderboardUnit
          }}</span>
        </div>

        <div
          v-if="selectedPeriod === 'weekly'"
          class="flex justify-between"
          :class="{ 'justify-end': !canNavigatePrevious }"
        >
          <Button
            v-if="canNavigatePrevious"
            variant="ghost"
            class="has-[>svg]:px-1"
            @click="navigateWeek(-1)"
          >
            <ChevronLeft />
            Previous
          </Button>
          <Button
            v-if="canNavigateNext"
            variant="ghost"
            class="has-[>svg]:px-1"
            @click="navigateWeek(1)"
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div class="flex flex-col gap-6 sm:gap-7" data-testid="leaderboard">
        <LeaderboardItem
          v-for="record in latestRecords"
          :key="record.name"
          :record="record"
          :max-value="maxValue"
        />
      </div>
    </div>
  </div>
</template>
