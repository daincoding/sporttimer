import { useState } from 'react'
import { TIMER_COPY, TIMER_LIMITS } from '../constants/timer'
import type { TimerSettings } from '../types/timer'

type TimerSettingsFormProps = {
  error: string
  onReset: () => void
  onSettingsChange: (settings: TimerSettings) => void
  onStart: () => void
  settings: TimerSettings
}

type TimerSettingInputProps = {
  id: string
  labelId: string
  max: number
  min: number
  onChange: (value: number) => void
  unit: string
  value: number
}

function TimerSettingInput({ id, labelId, max, min, onChange, unit, value }: TimerSettingInputProps) {
  const [inputState, setInputState] = useState({ value, text: String(value) })

  if (inputState.value !== value) {
    setInputState({ value, text: String(value) })
  }

  const commitInput = () => {
    const parsedValue = Number(inputState.text)
    const committedValue =
      inputState.text.trim() && Number.isFinite(parsedValue)
        ? Math.min(max, Math.max(min, Math.round(parsedValue)))
        : value

    setInputState({ value, text: String(committedValue) })
    if (committedValue !== value) {
      onChange(committedValue)
    }
  }

  return (
    <span className="timer-setting-value">
      <input
        aria-labelledby={labelId}
        className="timer-setting-input"
        id={id}
        max={max}
        min={min}
        onBlur={commitInput}
        onChange={(event) => {
          const nextInputValue = event.currentTarget.value
          setInputState({ value, text: nextInputValue })
          const parsedValue = Number(nextInputValue)
          if (
            nextInputValue !== '' &&
            Number.isInteger(parsedValue) &&
            parsedValue >= min &&
            parsedValue <= max
          ) {
            onChange(parsedValue)
          }
        }}
        step="1"
        type="number"
        value={inputState.text}
      />
      <span>{unit}</span>
    </span>
  )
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
      <div className="timer-slider">
        <div className="timer-slider-copy">
          <label id="rounds-label" htmlFor="rounds-value">
            {TIMER_COPY.roundsLabel}
          </label>
          <TimerSettingInput
            id="rounds-value"
            labelId="rounds-label"
            max={TIMER_LIMITS.rounds.max}
            min={TIMER_LIMITS.rounds.min}
            onChange={(rounds) => onSettingsChange({ ...settings, rounds })}
            unit={TIMER_COPY.roundsUnit}
            value={settings.rounds}
          />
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

      <div className="timer-slider">
        <div className="timer-slider-copy">
          <label id="repetition-seconds-label" htmlFor="repetition-seconds-value">
            {TIMER_COPY.repetitionLabel}
          </label>
          <TimerSettingInput
            id="repetition-seconds-value"
            labelId="repetition-seconds-label"
            max={TIMER_LIMITS.repetitionSeconds.max}
            min={TIMER_LIMITS.repetitionSeconds.min}
            onChange={(repetitionSeconds) =>
              onSettingsChange({ ...settings, repetitionSeconds })
            }
            unit={TIMER_COPY.secondsUnit}
            value={settings.repetitionSeconds}
          />
        </div>
        <input
          aria-labelledby="repetition-seconds-label"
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
      </div>

      <div className="timer-slider">
        <div className="timer-slider-copy">
          <label id="break-seconds-label" htmlFor="break-seconds-value">
            {TIMER_COPY.breakLabel}
          </label>
          <TimerSettingInput
            id="break-seconds-value"
            labelId="break-seconds-label"
            max={TIMER_LIMITS.breakSeconds.max}
            min={TIMER_LIMITS.breakSeconds.min}
            onChange={(breakSeconds) => onSettingsChange({ ...settings, breakSeconds })}
            unit={TIMER_COPY.secondsUnit}
            value={settings.breakSeconds}
          />
        </div>
        <input
          aria-labelledby="break-seconds-label"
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
      </div>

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