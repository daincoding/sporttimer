import { TIMER_COUNTDOWN_SECONDS, TIMER_LIMITS } from '../constants/timer'
import type { TimerSettings, TimerSnapshot } from '../types/timer'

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

export function getTimerSnapshot(
  settings: TimerSettings,
  startedAt: number,
  currentTime: number,
): TimerSnapshot | null {
  if (!isValidTimerSettings(settings) || !Number.isFinite(startedAt) || !Number.isFinite(currentTime)) {
    throw new Error('Cannot calculate timer state from invalid input')
  }

  const elapsedMilliseconds = Math.max(0, currentTime - startedAt)
  const durationMilliseconds =
    (TIMER_COUNTDOWN_SECONDS +
      settings.rounds * settings.repetitionSeconds +
      (settings.rounds - 1) * settings.breakSeconds) *
    1000

  if (elapsedMilliseconds >= durationMilliseconds) {
    return null
  }

  const progress = elapsedMilliseconds / durationMilliseconds

  if (elapsedMilliseconds < TIMER_COUNTDOWN_SECONDS * 1000) {
    return {
      phase: 'countdown',
      secondsRemaining:
        TIMER_COUNTDOWN_SECONDS - Math.floor(elapsedMilliseconds / 1000),
      round: 0,
      progress,
    }
  }

  let phaseElapsedMilliseconds = elapsedMilliseconds - TIMER_COUNTDOWN_SECONDS * 1000

  for (let round = 1; round <= settings.rounds; round += 1) {
    const repetitionMilliseconds = settings.repetitionSeconds * 1000

    if (phaseElapsedMilliseconds < repetitionMilliseconds) {
      return {
        phase: 'work',
        secondsRemaining: Math.max(
          1,
          Math.ceil((repetitionMilliseconds - phaseElapsedMilliseconds) / 1000),
        ),
        round,
        progress,
      }
    }

    phaseElapsedMilliseconds -= repetitionMilliseconds

    if (round < settings.rounds) {
      const breakMilliseconds = settings.breakSeconds * 1000

      if (phaseElapsedMilliseconds < breakMilliseconds) {
        return {
          phase: 'break',
          secondsRemaining: Math.max(
            1,
            Math.ceil((breakMilliseconds - phaseElapsedMilliseconds) / 1000),
          ),
          round,
          progress,
        }
      }

      phaseElapsedMilliseconds -= breakMilliseconds
    }
  }

  return null
}