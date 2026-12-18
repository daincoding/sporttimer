import { TIMER_COPY } from '../constants/timer'

type TimerControlsProps = {
  isPaused: boolean
  onPause: () => void
  onResume: () => void
  onStop: () => void
}

function TimerControls({ isPaused, onPause, onResume, onStop }: TimerControlsProps) {
  return (
    <div className="timer-session-controls">
      <button
        className="timer-session-control timer-pause-button"
        onClick={isPaused ? onResume : onPause}
        type="button"
      >
        <span aria-hidden="true">{isPaused ? '▶' : 'Ⅱ'}</span>
        {isPaused ? TIMER_COPY.resumeButton : TIMER_COPY.pauseButton}
      </button>
      <button
        className="timer-session-control timer-stop-button"
        onClick={onStop}
        type="button"
      >
        {TIMER_COPY.stopButton}
      </button>
    </div>
  )
}

export default TimerControls