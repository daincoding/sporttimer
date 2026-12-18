import { useEffect, useRef, useState } from 'react'
import { TIMER_COPY, TIMER_DEFAULT_SETTINGS } from '../constants/timer'
import { useIntervalTimer } from '../hooks/useIntervalTimer'
import { createLogger } from '../lib/logger'
import type { TimerSettings } from '../types/timer'
import TimerSession from './TimerSession'
import TimerSettingsForm from './TimerSettingsForm'
import './TimerPage.css'

const logger = createLogger('timer')

type TimerPageProps = {
  username: string
}

function TimerPage({ username }: TimerPageProps) {
  const [settings, setSettings] = useState<TimerSettings>({ ...TIMER_DEFAULT_SETTINGS })
  const timer = useIntervalTimer(settings)
  const hasLoggedView = useRef(false)

  useEffect(() => {
    if (!hasLoggedView.current) {
      logger.info('Timer view opened')
      hasLoggedView.current = true
    }
  }, [])

  const timerHue = timer.snapshot ? Math.round(timer.snapshot.progress * 175) : 0

  return (
    <main
      className={`timer-page${timer.isActive ? ' timer-page--active' : ''}`}
      style={
        timer.snapshot ? { backgroundColor: `hsl(${timerHue} 68% 28%)` } : undefined
      }
    >
      {timer.snapshot ? (
        <TimerSession
          isPaused={timer.isPaused}
          onPause={timer.pause}
          onResume={timer.resume}
          onStop={timer.stop}
          settings={settings}
          snapshot={timer.snapshot}
        />
      ) : (
        <section className="timer-setup" aria-labelledby="timer-settings-heading">
          <p className="timer-eyebrow">{TIMER_COPY.brand}</p>
          <h1 className="timer-greeting">{TIMER_COPY.greeting(username.trim() || 'there')}</h1>
          <div className="timer-setup-heading">
            <h2 id="timer-settings-heading">{TIMER_COPY.settingsTitle}</h2>
            <p>{TIMER_COPY.setupHint}</p>
          </div>
          <TimerSettingsForm
            error={timer.error}
            onReset={() => {
              setSettings({ ...TIMER_DEFAULT_SETTINGS })
              timer.reset()
            }}
            onSettingsChange={setSettings}
            onStart={timer.start}
            settings={settings}
          />
        </section>
      )}
    </main>
  )
}

export default TimerPage