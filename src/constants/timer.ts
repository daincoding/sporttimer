import type { TimerSettings } from '../types/timer'

export const TIMER_DEFAULT_SETTINGS: TimerSettings = {
  rounds: 8,
  repetitionSeconds: 30,
  breakSeconds: 10,
}

export const TIMER_LIMITS = {
  rounds: { min: 1, max: 30 },
  repetitionSeconds: { min: 5, max: 120 },
  breakSeconds: { min: 5, max: 120 },
} as const

export const TIMER_COUNTDOWN_SECONDS = 5

export const TIMER_COPY = {
  brand: 'SPORTTIMER',
  settingsTitle: 'Timer Settings',
  greeting: (username: string) => `Hello ${username}`,
  setupHint: 'Set your pace, then get moving.',
  roundsLabel: 'How many repeats?',
  roundsUnit: 'repeats',
  repetitionLabel: 'Seconds per repetition',
  breakLabel: 'Break between repetitions',
  secondsUnit: 'sec',
  startButton: 'Start',
  resetButton: 'Reset',
  pauseButton: 'Pause',
  resumeButton: 'Resume',
  stopButton: 'Stop',
  countdownLabel: 'Get ready',
  workLabel: 'Repetition',
  breakPhaseLabel: 'Break',
  pausedLabel: 'Paused',
  roundOf: (round: number, total: number) => `${round} of ${total}`,
  invalidSettings: 'Timer settings are outside the allowed ranges. Please reset and try again.',
  timerError: 'The timer stopped unexpectedly. Your settings are ready to try again.',
} as const