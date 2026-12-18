import { TIMER_COPY } from '../constants/timer'
import type { TimerSnapshot, TimerSettings } from '../types/timer'
import TimerControls from './TimerControls'

type TimerSessionProps = {
  isPaused: boolean
  onPause: () => void
  onResume: () => void
  onStop: () => void
  snapshot: TimerSnapshot
  settings: TimerSettings
}

function TimerSession({ isPaused, onPause, onResume, onStop, snapshot, settings }: TimerSessionProps) {
  const displaySeconds = Number.isInteger(snapshot.secondsRemaining)
    ? String(snapshot.secondsRemaining)
    : snapshot.secondsRemaining.toFixed(1)
  const phaseLabel =
    snapshot.phase === 'countdown'
      ? TIMER_COPY.countdownLabel
      : snapshot.phase === 'work'
        ? TIMER_COPY.workLabel
        : TIMER_COPY.breakPhaseLabel

  return (
    <section
      className="timer-session"
      aria-label={isPaused ? TIMER_COPY.pausedLabel : phaseLabel}
    >
      <div className="timer-session-display">
        <p className="timer-session-phase">{phaseLabel}</p>
        {isPaused && (
          <p className="timer-session-paused" role="status">
            {TIMER_COPY.pausedLabel}
          </p>
        )}
        {snapshot.phase !== 'countdown' && (
          <p className="timer-session-round">
            {TIMER_COPY.roundOf(snapshot.round, settings.rounds)}
          </p>
        )}
        <p className="timer-seconds" role="timer" aria-label={`${displaySeconds} seconds`}>
          {displaySeconds}
        </p>
      </div>
      <TimerControls
        isPaused={isPaused}
        onPause={onPause}
        onResume={onResume}
        onStop={onStop}
      />
    </section>
  )
}

export default TimerSession