export type TimerSettings = {
  rounds: number
  repetitionSeconds: number
  breakSeconds: number
}

export type ActiveTimerPhase = 'countdown' | 'work' | 'break'

export type TimerSnapshot = {
  phase: ActiveTimerPhase
  secondsRemaining: number
  round: number
  progress: number
}