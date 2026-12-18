import { TIMER_COPY, TIMER_LIMITS } from '../constants/timer'
import type { TimerSettings } from '../types/timer'

type TimerSettingsFormProps = {
  error: string
  onReset: () => void
  onSettingsChange: (settings: TimerSettings) => void
  onStart: () => void
  settings: TimerSettings
}

function TimerSettingsForm({
  error,
  onReset,
  onSettingsChange,
  onStart,
  settings,
}: TimerSettingsFormProps) {
  return (
    <form
      className="timer-settings"
      onSubmit={(event) => {
        event.preventDefault()
        onStart()
      }}
    >
      <label className="timer-slider" htmlFor="rounds">
        <span className="timer-slider-copy">
          <span>{TIMER_COPY.roundsLabel}</span>
          <output htmlFor="rounds">
            {settings.rounds} {TIMER_COPY.roundsUnit}
          </output>
        </span>
        <input
          id="rounds"
          max={TIMER_LIMITS.rounds.max}
          min={TIMER_LIMITS.rounds.min}
          onChange={(event) =>
            onSettingsChange({ ...settings, rounds: Number(event.currentTarget.value) })
          }
          type="range"
          value={settings.rounds}
        />
        <span className="timer-slider-limits" aria-hidden="true">
          <span>{TIMER_LIMITS.rounds.min}</span>
          <span>{TIMER_LIMITS.rounds.max}</span>
        </span>
      </label>

      <label className="timer-slider" htmlFor="repetition-seconds">
        <span className="timer-slider-copy">
          <span>{TIMER_COPY.repetitionLabel}</span>
          <output htmlFor="repetition-seconds">
            {settings.repetitionSeconds} {TIMER_COPY.secondsUnit}
          </output>
        </span>
        <input
          id="repetition-seconds"
          max={TIMER_LIMITS.repetitionSeconds.max}
          min={TIMER_LIMITS.repetitionSeconds.min}
          onChange={(event) =>
            onSettingsChange({ ...settings, repetitionSeconds: Number(event.currentTarget.value) })
          }
          type="range"
          value={settings.repetitionSeconds}
        />
        <span className="timer-slider-limits" aria-hidden="true">
          <span>{TIMER_LIMITS.repetitionSeconds.min}</span>
          <span>{TIMER_LIMITS.repetitionSeconds.max}</span>
        </span>
      </label>

      <label className="timer-slider" htmlFor="break-seconds">
        <span className="timer-slider-copy">
          <span>{TIMER_COPY.breakLabel}</span>
          <output htmlFor="break-seconds">
            {settings.breakSeconds} {TIMER_COPY.secondsUnit}
          </output>
        </span>
        <input
          id="break-seconds"
          max={TIMER_LIMITS.breakSeconds.max}
          min={TIMER_LIMITS.breakSeconds.min}
          onChange={(event) =>
            onSettingsChange({ ...settings, breakSeconds: Number(event.currentTarget.value) })
          }
          type="range"
          value={settings.breakSeconds}
        />
        <span className="timer-slider-limits" aria-hidden="true">
          <span>{TIMER_LIMITS.breakSeconds.min}</span>
          <span>{TIMER_LIMITS.breakSeconds.max}</span>
        </span>
      </label>

      <div className="timer-actions">
        <button className="timer-start-button" type="submit">
          {TIMER_COPY.startButton}
        </button>
        <button className="timer-reset-button" onClick={onReset} type="button">
          {TIMER_COPY.resetButton}
        </button>
      </div>

      {error && (
        <p className="timer-error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export default TimerSettingsForm