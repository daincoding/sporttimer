import { describe, expect, it } from 'vitest'
import { createTimerPlan, getTimerSnapshot, isValidTimerSettings } from './timer'
import { TIMER_DEFAULT_MODIFIERS } from '../constants/timer'
import type { TimerModifiers, TimerSettings } from '../types/timer'

const settings: TimerSettings = {
  rounds: 2,
  repetitionSeconds: 30,
  breakSeconds: 10,
}

const defaultPlan = createTimerPlan(settings)

describe('timer calculations', () => {
  it('accepts settings within the supported ranges', () => {
    expect(isValidTimerSettings(settings)).toBe(true)
    expect(isValidTimerSettings({ rounds: 0, repetitionSeconds: 30, breakSeconds: 10 })).toBe(false)
    expect(isValidTimerSettings({ rounds: 8, repetitionSeconds: 121, breakSeconds: 10 })).toBe(false)
    expect(isValidTimerSettings({ rounds: 8, repetitionSeconds: 30, breakSeconds: 4 })).toBe(false)
  })

  it('moves from the five-second countdown into work and breaks on exact boundaries', () => {
    const startedAt = 1_000

    expect(getTimerSnapshot(defaultPlan, startedAt, startedAt + 4_999)).toMatchObject({
      phase: 'countdown',
      secondsRemaining: 1,
    })
    expect(getTimerSnapshot(defaultPlan, startedAt, startedAt + 5_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 30,
      round: 1,
    })
    expect(getTimerSnapshot(defaultPlan, startedAt, startedAt + 35_000)).toMatchObject({
      phase: 'break',
      secondsRemaining: 10,
      round: 1,
    })
    expect(getTimerSnapshot(defaultPlan, startedAt, startedAt + 45_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 30,
      round: 2,
    })
  })

  it('returns to completion at the end of the final repetition', () => {
    const startedAt = 0

    expect(getTimerSnapshot(defaultPlan, startedAt, startedAt + 74_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 1,
      round: 2,
    })
    expect(getTimerSnapshot(defaultPlan, startedAt, startedAt + 75_000)).toBeNull()
  })

  it('applies Ralf two-second steps and the five-to-one finish', () => {
    const ralfPlan = createTimerPlan(
      { ...settings, rounds: 1 },
      { ...TIMER_DEFAULT_MODIFIERS, ralf: true },
    )
    const workStages = ralfPlan.phases[1].stages

    expect(workStages.map((stage) => stage.secondsRemaining)).toEqual([
      30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 5, 1,
    ])
    expect(getTimerSnapshot(ralfPlan, 0, 6_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 28,
    })
    expect(getTimerSnapshot(ralfPlan, 0, 16_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 5,
    })
    expect(getTimerSnapshot(ralfPlan, 0, 17_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 1,
    })

    const oddRalfPlan = createTimerPlan(
      { ...settings, repetitionSeconds: 11, breakSeconds: 9 },
      { ...TIMER_DEFAULT_MODIFIERS, ralf: true },
    )
    expect(oddRalfPlan.phases[1].stages.map((stage) => stage.secondsRemaining)).toEqual([
      11, 9, 5, 1,
    ])
    expect(oddRalfPlan.phases[2].stages.map((stage) => stage.secondsRemaining)).toEqual([
      9, 8, 7, 6, 5, 4, 3, 2, 1,
    ])
  })

  it('jumps directly from five to one second with the Ralf modifier', () => {
    const ralfPlan = createTimerPlan(
      { ...settings, rounds: 1, repetitionSeconds: 5 },
      { ...TIMER_DEFAULT_MODIFIERS, ralf: true },
    )

    expect(ralfPlan.phases[1].stages.map((stage) => stage.secondsRemaining)).toEqual([5, 1])
  })

  it('adds a random Jens decimal tail once per repetition', () => {
    const jensModifiers: TimerModifiers = { ...TIMER_DEFAULT_MODIFIERS, jens: true }
    const jensPlan = createTimerPlan({ ...settings, rounds: 1 }, jensModifiers, () => 0)
    const workStages = jensPlan.phases[1].stages

    expect(workStages.slice(-2).map((stage) => stage.secondsRemaining)).toEqual([1, 0.5])
    expect(workStages.at(-1)?.durationMilliseconds).toBe(1000)
    expect(getTimerSnapshot(jensPlan, 0, 35_000)).toMatchObject({
      phase: 'work',
      secondsRemaining: 0.5,
    })
    expect(getTimerSnapshot(jensPlan, 0, 36_000)).toBeNull()

    const maximumJensPlan = createTimerPlan(
      { ...settings, rounds: 1 },
      jensModifiers,
      () => 1,
    )
    expect(maximumJensPlan.phases[1].stages.slice(-9).map((stage) => stage.secondsRemaining)).toEqual(
      [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1],
    )
  })

  it('starts Alex at repeat two, removes two above ten, and halves the final work phase', () => {
    const alexPlan = createTimerPlan(
      { ...settings, rounds: 12 },
      { ...TIMER_DEFAULT_MODIFIERS, alex: true },
    )
    const workPhases = alexPlan.phases.filter((phase) => phase.phase === 'work')
    const finalWorkPhase = workPhases.at(-1)

    expect(workPhases).toHaveLength(10)
    expect(workPhases[0].round).toBe(2)
    expect(finalWorkPhase?.round).toBe(11)
    expect(
      finalWorkPhase?.stages.reduce((total, stage) => total + stage.durationMilliseconds, 0),
    ).toBe(15_000)
  })

  it('rejects a timer plan with more than one active modifier', () => {
    expect(() =>
      createTimerPlan(settings, { jens: true, ralf: true, alex: false }),
    ).toThrow('Cannot create a timer plan with multiple modifiers enabled')
  })

  it('rejects invalid timer inputs instead of producing an unsafe timer state', () => {
    expect(() =>
      createTimerPlan({ ...settings, rounds: 31 }),
    ).toThrow('Cannot create a timer plan from invalid settings')
    expect(() => getTimerSnapshot(defaultPlan, Number.NaN, 0)).toThrow(
      'Cannot calculate timer state from invalid input',
    )
  })
})