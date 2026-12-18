import {
  TIMER_COUNTDOWN_SECONDS,
  TIMER_DEFAULT_MODIFIERS,
  TIMER_LIMITS,
} from '../constants/timer'
import type {
  TimerModifiers,
  TimerPlan,
  TimerPlanPhase,
  TimerPlanStage,
  TimerSettings,
  TimerSnapshot,
} from '../types/timer'
import { AlexModifier } from './timer-modifiers/AlexModifier'
import { JensModifier } from './timer-modifiers/JensModifier'
import { RalfModifier } from './timer-modifiers/RalfModifier'

const ONE_SECOND_MILLISECONDS = 1000

export function isValidTimerSettings(settings: TimerSettings): boolean {
  return (
    Number.isInteger(settings.rounds) &&
    settings.rounds >= TIMER_LIMITS.rounds.min &&
    settings.rounds <= TIMER_LIMITS.rounds.max &&
    Number.isInteger(settings.repetitionSeconds) &&
    settings.repetitionSeconds >= TIMER_LIMITS.repetitionSeconds.min &&
    settings.repetitionSeconds <= TIMER_LIMITS.repetitionSeconds.max &&
    Number.isInteger(settings.breakSeconds) &&
    settings.breakSeconds >= TIMER_LIMITS.breakSeconds.min &&
    settings.breakSeconds <= TIMER_LIMITS.breakSeconds.max
  )
}

export function createTimerPlan(
  settings: TimerSettings,
  modifiers: TimerModifiers = TIMER_DEFAULT_MODIFIERS,
  random: () => number = Math.random,
): TimerPlan {
  if (Object.values(modifiers).filter(Boolean).length > 1) {
    throw new Error('Cannot create a timer plan with multiple modifiers enabled')
  }

  if (!isValidTimerSettings(settings)) {
    throw new Error('Cannot create a timer plan from invalid settings')
  }

  const phases: TimerPlanPhase[] = []
  const alexModifier = new AlexModifier()
  const ralfModifier = new RalfModifier()
  const jensModifier = new JensModifier()
  const alexRoundPlan = modifiers.alex
    ? alexModifier.getRoundPlan(settings.rounds)
    : {
        firstRound: 1,
        lastRound: settings.rounds,
        rounds: settings.rounds,
        halvesLastRound: false,
      }

  phases.push({
    phase: 'countdown',
    round: 0,
    stages: createStages(countDownByOne(TIMER_COUNTDOWN_SECONDS)),
  })

  for (let roundOffset = 0; roundOffset < alexRoundPlan.rounds; roundOffset += 1) {
    const round = alexRoundPlan.firstRound + roundOffset
    const isLastRound = round === alexRoundPlan.lastRound
    const repetitionSeconds =
      modifiers.alex && alexRoundPlan.halvesLastRound && isLastRound
        ? settings.repetitionSeconds / 2
        : settings.repetitionSeconds
    const workStages = createStages(
      getPhaseCountdownValues(repetitionSeconds, modifiers.ralf, ralfModifier),
    )

    if (modifiers.jens) {
      workStages.push(
        ...jensModifier.getCountdownValues(random).map((secondsRemaining) => ({
          secondsRemaining,
          durationMilliseconds: ONE_SECOND_MILLISECONDS,
        })),
      )
    }

    phases.push({ phase: 'work', round, stages: workStages })

    if (roundOffset < alexRoundPlan.rounds - 1) {
      phases.push({
        phase: 'break',
        round,
        stages: createStages(countDownByOne(settings.breakSeconds)),
      })
    }
  }

  const durationMilliseconds = phases.reduce(
    (total, phase) =>
      total + phase.stages.reduce((phaseTotal, stage) => phaseTotal + stage.durationMilliseconds, 0),
    0,
  )

  return { phases, durationMilliseconds }
}

export function getTimerSnapshot(
  plan: TimerPlan,
  startedAt: number,
  currentTime: number,
): TimerSnapshot | null {
  if (
    !Number.isFinite(startedAt) ||
    !Number.isFinite(currentTime) ||
    !Number.isFinite(plan.durationMilliseconds) ||
    plan.durationMilliseconds < 0
  ) {
    throw new Error('Cannot calculate timer state from invalid input')
  }

  const elapsedMilliseconds = Math.max(0, currentTime - startedAt)

  if (elapsedMilliseconds >= plan.durationMilliseconds) {
    return null
  }

  let phaseElapsedMilliseconds = elapsedMilliseconds

  for (const phase of plan.phases) {
    for (const stage of phase.stages) {
      if (phaseElapsedMilliseconds < stage.durationMilliseconds) {
        return {
          phase: phase.phase,
          secondsRemaining: stage.secondsRemaining,
          round: phase.round,
          progress: elapsedMilliseconds / plan.durationMilliseconds,
        }
      }

      phaseElapsedMilliseconds -= stage.durationMilliseconds
    }
  }

  return null
}

function getPhaseCountdownValues(
  seconds: number,
  useRalfModifier: boolean,
  ralfModifier: RalfModifier,
): number[] {
  return useRalfModifier ? ralfModifier.getCountdownValues(seconds) : countDownByOne(seconds)
}

function countDownByOne(seconds: number): number[] {
  const values: number[] = []

  for (let remaining = seconds; remaining > 0; remaining -= 1) {
    values.push(remaining)
  }

  return values
}

function createStages(values: number[]): TimerPlanStage[] {
  return values.map((secondsRemaining, index) => ({
    secondsRemaining,
    durationMilliseconds:
      index === values.length - 1 && secondsRemaining < 1
        ? secondsRemaining * ONE_SECOND_MILLISECONDS
        : ONE_SECOND_MILLISECONDS,
  }))
}