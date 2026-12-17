import { useEffect, useRef } from 'react'
import { createLogger } from '../lib/logger'
import './TimerPage.css'

const logger = createLogger('timer')

function TimerPage() {
  const hasLoggedView = useRef(false)

  useEffect(() => {
    if (!hasLoggedView.current) {
      logger.info('Timer view opened')
      hasLoggedView.current = true
    }
  }, [])

  return (
    <main className="timer-page">
      <section className="timer-placeholder" aria-labelledby="timer-heading">
        <p className="timer-eyebrow">SPORTTIMER · PREVIEW</p>
        <h1 id="timer-heading">Hello World</h1>
        <p className="timer-note">
          Preview only. Sign-in is not configured, and no credentials were checked or sent.
        </p>
      </section>
    </main>
  )
}

export default TimerPage