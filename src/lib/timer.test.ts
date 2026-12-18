import { describe, expect, it } from 'vitest'
import { getTimerSnapshot, isValidTimerSettings } from './timer'
import type { TimerSettings } from '../types/timer'

const settings: TimerSettings = {
  rounds: 2,
  repetitionSeconds: 30,
  breakSeconds: 10,
}

describe('timer calculations', () => {
  it('accepts settings within the supported ranges', () => {
    expect(isValidTimerSettings(settings)).toBe(true)
    expect(isValidTimerSettings({ rounds: 0, repetitionSeconds: 30, breakSeconds: 10 })).toBe(false)
    expect(isValidTimerSettings({ rounds: 8, repetitionSeconds: 121, breakSeconds: 10 })).toBe(false)
    expect(isValidTimerSettings({ rounds: 8, repetitionSeconds: 30, breakSeconds: 4 })).toBe(false)
  })

  it('moves from the five-second countdown into work and breaks on exact boundaries', () => {
    const startedAt = 1_000

    expect(getTimerSnapshot(settings, startedAt, startedAt + 4_999)).toMatchObject({
      phase: 'countdown',
      secondsRemaining: 1,
    })
    expect(getTimerSnapshot(settings, startedAt, startedAt + 5_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 30,
      round: 1,
    })
    expect(getTimerSnapshot(settings, startedAt, startedAt + 35_000)).toMatchObject({
      phase: 'break',
      secondsRemaining: 10,
      round: 1,
    })
    expect(getTimerSnapshot(settings, startedAt, startedAt + 45_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 30,
      round: 2,
    })
  })

  it('returns to completion at the end of the final repetition', () => {
    const startedAt = 0

    expect(getTimerSnapshot(settings, startedAt, startedAt + 74_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 1,
      round: 2,
    })
    expect(getTimerSnapshot(settings, startedAt, startedAt + 75_000)).toBeNull()
  })

  it('rejects invalid timer inputs instead of producing an unsafe timer state', () => {
    expect(() =>
      getTimerSnapshot({ ...settings, rounds: 31 }, 0, 0),
    ).toThrow('Cannot calculate timer state from invalid input')
    expect(() => getTimerSnapshot(settings, Number.NaN, 0)).toThrow(
      'Cannot calculate timer state from invalid input',
    )
  })
})