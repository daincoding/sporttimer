import { useEffect, useRef, useState } from 'react'
import {
  TIMER_COPY,
  TIMER_DEFAULT_MODIFIERS,
  TIMER_DEFAULT_SETTINGS,
} from '../constants/timer'
import { useIntervalTimer } from '../hooks/useIntervalTimer'
import { useTimerSounds } from '../hooks/useTimerSounds'
import { createLogger } from '../lib/logger'
import type { TimerModifiers, TimerSettings } from '../types/timer'
import TimerModifiersMenu from './TimerModifiersMenu'
import TimerSession from './TimerSession'
import TimerSettingsForm from './TimerSettingsForm'
import './TimerPage.css'

const logger = createLogger('timer')

function TimerPage() {
  const [settings, setSettings] = useState<TimerSettings>({ ...TIMER_DEFAULT_SETTINGS })
  const [modifiers, setModifiers] = useState<TimerModifiers>({ ...TIMER_DEFAULT_MODIFIERS })
  const timer = useIntervalTimer(settings, modifiers)
  const timerSounds = useTimerSounds(timer.snapshot, timer.isPaused)
  const hasLoggedView = useRef(false)

  useEffect(() => {
    if (!hasLoggedView.current) {
      logger.info('Timer view opened')
      hasLoggedView.current = true
    }
  }, [])

  const timerHue = timer.snapshot ? Math.round(timer.snapshot.progress * 175) : 0
  const startTimer = () => {
    timerSounds.resetCueTracking()
    timerSounds.prepareSounds()
    timer.start()
  }
  const stopTimer = () => {
    timerSounds.resetCueTracking()
    timer.stop()
  }

  return (
    <main
      className={`timer-page${timer.isActive ? ' timer-page--active' : ''}`}
      style={
        timer.snapshot ? { backgroundColor: `hsl(${timerHue} 68% 28%)` } : undefined
      }
    >
      {!timer.snapshot && (
        <TimerModifiersMenu modifiers={modifiers} onChange={setModifiers} />
      )}
      {timer.snapshot ? (
        <TimerSession
          isPaused={timer.isPaused}
          onPause={timer.pause}
          onResume={timer.resume}
          onStop={stopTimer}
          settings={settings}
          snapshot={timer.snapshot}
        />
      ) : (
        <section className="timer-setup" aria-labelledby="timer-settings-heading">
          <p className="timer-eyebrow">{TIMER_COPY.brand}</p>
          <h1 className="timer-greeting">{TIMER_COPY.greeting}</h1>
          <div className="timer-setup-heading">
            <h2 id="timer-settings-heading">{TIMER_COPY.settingsTitle}</h2>
            <p>{TIMER_COPY.setupHint}</p>
          </div>
          <TimerSettingsForm
            error={timer.error}
            onReset={() => {
              setSettings({ ...TIMER_DEFAULT_SETTINGS })
              setModifiers({ ...TIMER_DEFAULT_MODIFIERS })
              timer.reset()
            }}
            onSettingsChange={setSettings}
            onStart={startTimer}
            settings={settings}
          />
        </section>
      )}
    </main>
  )
}

export default TimerPage