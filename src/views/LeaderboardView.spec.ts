import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { nextTick } from 'vue'

import type { LeaderboardData } from '@/types/leaderboard.ts'

import LeaderboardItem from '@/components/LeaderboardItem.vue'

import LeaderboardView from './LeaderboardView.vue'

describe('LeaderboardView', () => {
  const createLeaderboardData = (
    overrides: Partial<LeaderboardData>,
  ): LeaderboardData => ({
    daily: { '2026-11-10': [{ rank: 1, steps: 2883, username: 'User1' }] },
    lastFetch: '2026-11-10T02:05:02',
    monthly: [{ averageSteps: 19266.8, rank: 1, username: 'NovUser' }],
    monthlyTeams: [{ averageSteps: 8000.0, rank: 1, team: 'Team1' }],
    streaks10k: [{ days: 19, rank: 1, username: '10kUser' }],
    streaks5k: [{ days: 29, rank: 1, username: '5kUser' }],
    weekly: {
      '2026-10-12': [{ averageSteps: 15756.3, rank: 1, username: 'User1' }],
    },
    ...overrides,
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  test('displays the latest available daily leaderboard', async () => {
    const mockLeaderboardData = createLeaderboardData({
      daily: {
        '2026-11-09': [
          { rank: 1, steps: 30000, username: 'User10' },
          { rank: 2, steps: 29636, username: 'User9' },
          { rank: 3, steps: 21120, username: 'User8' },
          { rank: 4, steps: 20477, username: 'User7' },
          { rank: 5, steps: 17453, username: 'User6' },
          { rank: 6, steps: 17333, username: 'User5' },
          { rank: 7, steps: 17229, username: 'User4' },
          { rank: 8, steps: 16795, username: 'User3' },
          { rank: 9, steps: 16495, username: 'User2' },
          { rank: 10, steps: 15000, username: 'User1' },
        ],
        '2026-11-10': [],
      },
    })

    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    const text = wrapper.text()
    expect(text).toContain('Leaderboard')
    expect(text).toContain('Last updated: 10 Nov, 2:05 am')
    expect(wrapper.get('h2').text()).toBe('Daily')
    expect(text).toContain('9 Nov')
    expect(text).toContain('steps')

    const leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(10)

    expect(leaderboardItems[2]?.text()).toContain('3')
    expect(leaderboardItems[8]?.text()).toContain('User2')
    expect(leaderboardItems[5]?.text()).toContain('17,333')

    const lastProgressBar = leaderboardItems[9]?.get('.bg-brand')
    expect(lastProgressBar?.attributes('style')).toContain('width: 50%')
  })

  test('displays all available records when fewer than 10 exist', async () => {
    const mockLeaderboardData = createLeaderboardData({
      daily: {
        '2026-11-09': [
          { rank: 1, steps: 31389, username: 'User10' },
          { rank: 2, steps: 30636, username: 'User9' },
          { rank: 3, steps: 21120, username: 'User8' },
          { rank: 4, steps: 20477, username: 'User7' },
          { rank: 5, steps: 17453, username: 'User6' },
          { rank: 6, steps: 17333, username: 'User5' },
          { rank: 7, steps: 17229, username: 'User4' },
          { rank: 8, steps: 16795, username: 'User3' },
          { rank: 9, steps: 16495, username: 'User2' },
          { rank: 10, steps: 15445, username: 'User1' },
        ],
        '2026-11-10': [{ rank: 1, steps: 589, username: 'User9' }],
      },
    })

    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    const leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(1)

    const firstLeaderboardItemText = leaderboardItems[0]?.text()
    expect(firstLeaderboardItemText).toContain('1')
    expect(firstLeaderboardItemText).toContain('User9')
    expect(firstLeaderboardItemText).toContain('589')

    const firstProgressBar = leaderboardItems[0]?.get('.bg-brand')
    expect(firstProgressBar?.attributes('style')).toContain('width: 100%')
  })

  test('displays the latest available weekly leaderboard', async () => {
    const mockLeaderboardData = createLeaderboardData({
      weekly: {
        '2026-10-12': [
          { averageSteps: 15756.3, rank: 1, username: 'User1' },
          { averageSteps: 15256.6, rank: 2, username: 'User3' },
        ],
        '2026-10-19': [
          { averageSteps: 17026.8, rank: 1, username: 'WeekUser' },
          { averageSteps: 15759.0, rank: 2, username: 'User3' },
          { averageSteps: 15136.3, rank: 3, username: 'User1' },
        ],
      },
    })
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    await wrapper.get('button[role="tab"]:nth-child(2)').trigger('mousedown')

    const text = wrapper.text()
    expect(text).toContain('Leaderboard')
    expect(text).toContain('Last updated: 10 Nov, 2:05 am')
    expect(wrapper.get('h2').text()).toBe('Weekly')
    expect(text).toContain('19 Oct - 25 Oct')
    expect(text).toContain('steps/day')

    const buttons = wrapper.findAll('button')
    expect(buttons.find((button) => button.text() === 'Previous')).toBeDefined()
    expect(buttons.find((button) => button.text() === 'Next')).toBeUndefined()

    const leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(3)

    const firstLeaderboardItemText = leaderboardItems[0]?.text()
    expect(firstLeaderboardItemText).toContain('WeekUser')
    expect(firstLeaderboardItemText).toContain('17,026')
  })

  test('navigates between available weekly leaderboard', async () => {
    const mockLeaderboardData = createLeaderboardData({
      weekly: {
        '2026-10-12': [
          { averageSteps: 15756.3, rank: 1, username: 'User1' },
          { averageSteps: 15256.6, rank: 2, username: 'User3' },
        ],
        '2026-10-19': [],
        '2026-10-26': [
          { averageSteps: 17026.8, rank: 1, username: 'WeekUser' },
          { averageSteps: 15759.0, rank: 2, username: 'User3' },
          { averageSteps: 15136.3, rank: 3, username: 'User1' },
        ],
      },
    })
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    await wrapper.get('button[role="tab"]:nth-child(2)').trigger('mousedown')

    expect(wrapper.text()).toContain('26 Oct - 1 Nov')
    let buttons = wrapper.findAll('button')
    expect(buttons.find((button) => button.text() === 'Previous')).toBeDefined()
    expect(buttons.find((button) => button.text() === 'Next')).toBeUndefined()
    let leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(3)
    let firstLeaderboardItemText = leaderboardItems[0]?.text()
    expect(firstLeaderboardItemText).toContain('WeekUser')
    expect(firstLeaderboardItemText).toContain('17,026')

    await buttons
      .find((button) => button.text() === 'Previous')!
      .trigger('click')
    expect(wrapper.text()).toContain('12 Oct - 18 Oct')
    buttons = wrapper.findAll('button')
    expect(
      buttons.find((button) => button.text() === 'Previous'),
    ).toBeUndefined()
    expect(buttons.find((button) => button.text() === 'Next')).toBeDefined()
    leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(2)
    firstLeaderboardItemText = leaderboardItems[0]?.text()
    expect(firstLeaderboardItemText).toContain('User1')
    expect(firstLeaderboardItemText).toContain('15,756')

    await buttons.find((button) => button.text() === 'Next')!.trigger('click')
    expect(wrapper.text()).toContain('26 Oct - 1 Nov')
  })

  test('displays the November leaderboard', async () => {
    const mockLeaderboardData = createLeaderboardData({
      monthly: [
        { averageSteps: 19266.8, rank: 1, username: 'NovUser' },
        { averageSteps: 16451.5, rank: 2, username: 'User2' },
      ],
    })
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    await wrapper.get('button[role="tab"]:nth-child(3)').trigger('mousedown')

    const text = wrapper.text()
    expect(text).toContain('Leaderboard')
    expect(text).toContain('Last updated: 10 Nov, 2:05 am')
    expect(wrapper.get('h2').text()).toBe('November')
    expect(text).toContain('1 Nov - 10 Nov')
    expect(text).toContain('steps/day')

    const leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(2)

    const firstLeaderboardItemText = leaderboardItems[0]?.text()
    expect(firstLeaderboardItemText).toContain('NovUser')
    expect(firstLeaderboardItemText).toContain('19,266')
  })

  test('displays the November team leaderboard', async () => {
    const mockLeaderboardData = createLeaderboardData({
      monthlyTeams: [
        { averageSteps: 8000.0, rank: 1, team: 'Team1' },
        { averageSteps: 6000.0, rank: 2, team: 'Team2' },
      ],
    })
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    await wrapper.get('button[role="tab"]:nth-child(3)').trigger('mousedown')

    let leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(1)
    expect(leaderboardItems[0]?.text()).toContain('NovUser')

    const tabLists = wrapper.findAll('div[role="tablist"]')
    await tabLists[1]
      ?.get('button[role="tab"]:nth-child(2)')
      .trigger('mousedown')

    leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(2)
    expect(leaderboardItems[0]?.text()).toContain('Team1')
  })

  test('displays the 5K streak leaderboard', async () => {
    const mockLeaderboardData = createLeaderboardData({
      streaks5k: [
        { days: 29, rank: 1, username: '5kUser' },
        { days: 29, rank: 1, username: 'User6' },
        { days: 28, rank: 3, username: 'User10' },
        { days: 28, rank: 3, username: 'User1' },
        { days: 23, rank: 5, username: 'User5' },
        { days: 22, rank: 6, username: 'User11' },
        { days: 20, rank: 7, username: 'User3' },
        { days: 18, rank: 8, username: 'User7' },
        { days: 17, rank: 9, username: 'User8' },
        { days: 17, rank: 9, username: 'User4' },
        { days: 17, rank: 9, username: 'User9' },
      ],
    })
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    await wrapper.get('button[role="tab"]:nth-child(4)').trigger('mousedown')

    const text = wrapper.text()
    expect(text).toContain('Leaderboard')
    expect(text).toContain('Last updated: 10 Nov, 2:05 am')
    expect(wrapper.get('h2').text()).toBe('Streak')
    expect(text).toContain('12 Oct - 10 Nov')
    expect(text).toContain('days')

    const leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(11)

    const firstLeaderboardItemText = leaderboardItems[0]?.text()
    expect(firstLeaderboardItemText).toContain('5kUser')
    expect(firstLeaderboardItemText).toContain('29')
  })

  test('displays the 10K weekday streak leaderboard', async () => {
    const mockLeaderboardData = createLeaderboardData({
      streaks10k: [
        { days: 19, rank: 1, username: '10kUser2' },
        { days: 18, rank: 2, username: '10kUser1' },
      ],
    })
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: async () => mockLeaderboardData, ok: true })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    await wrapper.get('button[role="tab"]:nth-child(4)').trigger('mousedown')

    let leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(1)
    expect(leaderboardItems[0]?.text()).toContain('5kUser')

    const tabLists = wrapper.findAll('div[role="tablist"]')
    await tabLists[1]
      ?.get('button[role="tab"]:nth-child(2)')
      .trigger('mousedown')

    leaderboardItems = wrapper.findAllComponents(LeaderboardItem)
    expect(leaderboardItems).toHaveLength(2)
    expect(leaderboardItems[0]?.text()).toContain('10kUser2')
  })

  test('displays loading state while fetching leaderboard data', async () => {
    const fetchMock = vi.fn().mockReturnValue(new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await nextTick()

    expect(wrapper.text()).toContain('Loading...')
  })

  test('displays error state when fetching data fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false })
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(LeaderboardView)
    await flushPromises()

    expect(wrapper.text()).toContain('Failed to load leaderboard data.')
  })
})
