export type TimerSettings = {
  rounds: number
  repetitionSeconds: number
  breakSeconds: number
}

export type TimerModifiers = {
  jens: boolean
  ralf: boolean
  alex: boolean
}

export type ActiveTimerPhase = 'countdown' | 'work' | 'break'

export type TimerSnapshot = {
  phase: ActiveTimerPhase
  secondsRemaining: number
  round: number
  progress: number
}

export type TimerPlanStage = {
  secondsRemaining: number
  durationMilliseconds: number
}

export type TimerPlanPhase = {
  phase: ActiveTimerPhase
  round: number
  stages: TimerPlanStage[]
}

export type TimerPlan = {
  phases: TimerPlanPhase[]
  durationMilliseconds: number
}