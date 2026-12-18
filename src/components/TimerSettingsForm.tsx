import { useEffect, useState } from 'react'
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
  const [roundsInput, setRoundsInput] = useState(String(settings.rounds))

  useEffect(() => {
    setRoundsInput(String(settings.rounds))
  }, [settings.rounds])

  const commitRoundsInput = () => {
    const parsedRounds = Number(roundsInput)
    const rounds =
      roundsInput.trim() && Number.isFinite(parsedRounds)
        ? Math.min(
            TIMER_LIMITS.rounds.max,
            Math.max(TIMER_LIMITS.rounds.min, Math.round(parsedRounds)),
          )
        : settings.rounds

    setRoundsInput(String(rounds))
    if (rounds !== settings.rounds) {
      onSettingsChange({ ...settings, rounds })
    }
  }

  return (
    <form
      className="timer-settings"
      onSubmit={(event) => {
        event.preventDefault()
        onStart()
      }}
    >
      <div className="timer-slider">
        <div className="timer-slider-copy">
          <label id="rounds-label" htmlFor="rounds">
            {TIMER_COPY.roundsLabel}
          </label>
          <span className="timer-rounds-value">
            <input
              aria-labelledby="rounds-label"
              className="timer-rounds-input"
              id="rounds-value"
              max={TIMER_LIMITS.rounds.max}
              min={TIMER_LIMITS.rounds.min}
              onBlur={commitRoundsInput}
              onChange={(event) => {
                const value = event.currentTarget.value
                setRoundsInput(value)
                const rounds = Number(value)
                if (
                  value !== '' &&
                  Number.isInteger(rounds) &&
                  rounds >= TIMER_LIMITS.rounds.min &&
                  rounds <= TIMER_LIMITS.rounds.max
                ) {
                  onSettingsChange({ ...settings, rounds })
                }
              }}
              type="number"
              value={roundsInput}
            />
            <span>{TIMER_COPY.roundsUnit}</span>
          </span>
        </div>
        <input
          aria-labelledby="rounds-label"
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
      </div>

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