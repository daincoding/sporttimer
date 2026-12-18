import type { TimerModifiers, TimerSettings } from '../types/timer'

export const TIMER_DEFAULT_SETTINGS: TimerSettings = {
  rounds: 8,
  repetitionSeconds: 30,
  breakSeconds: 10,
}

export const TIMER_DEFAULT_MODIFIERS: TimerModifiers = {
  jens: false,
  ralf: false,
  alex: false,
}

export const TIMER_LIMITS = {
  rounds: { min: 1, max: 30 },
  repetitionSeconds: { min: 5, max: 120 },
  breakSeconds: { min: 5, max: 120 },
} as const

export const TIMER_COUNTDOWN_SECONDS = 5

export const TIMER_SOUND_PATHS = {
  finalSecondsBeep: '/sounds/final-seconds-beep.mp3',
  repetitionStart: '/sounds/sport-whistle.mp3',
  repetitionEnd: '/sounds/repetition-complete.mp3',
} as const

export const TIMER_COPY = {
  brand: 'SPORTTIMER',
  settingsTitle: 'Timer Settings',
  greeting: 'Hello Jens',
  setupHint: 'Set your pace, then get moving.',
  modifiersLabel: 'Fun modifiers',
  jensModifierLabel: 'Jens Modifier',
  jensModifierDescription: 'Adds a random decimal countdown to the final second of each repetition.',
  ralfModifierLabel: 'Ralf Modifier',
  ralfModifierDescription:
    'Changes repetitions to two-second steps above ten, then jumps from five to one.',
  alexModifierLabel: 'Alex Modifier',
  alexModifierDescription: 'Starts at repeat two, removes extra repeats above ten, and halves the final one.',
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