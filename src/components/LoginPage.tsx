import { useEffect, useRef, useState } from 'react'
import { createLogger } from '../lib/logger'
import { validateLoginPassphrase } from '../validations/loginCredentials'
import './LoginPage.css'

const logger = createLogger('login')

type LoginPageProps = {
  onContinue: () => void
}

function LoginPage({ onContinue }: LoginPageProps) {
  const hasLoggedView = useRef(false)
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    if (!hasLoggedView.current) {
      logger.info('Login screen opened')
      hasLoggedView.current = true
    }
  }, [])

  return (
    <main className="login-page">
      <div className="login-panel">
        <form
          aria-label="Passphrase entry"
          className="login-form"
          onSubmit={(event) => {
            event.preventDefault()

            const formData = new FormData(event.currentTarget)
            const result = validateLoginPassphrase(String(formData.get('passphrase') ?? ''))

            if (result === 'not-configured') {
              setLoginError('Sign-in is not configured for this build. Ask the project owner.')
              logger.warn('Sign-in unavailable because the passphrase is not configured')
              return
            }

            if (result === 'rejected') {
              setLoginError('Passphrase is incorrect.')
              logger.warn('Sign-in rejected')
              return
            }

            setLoginError('')
            logger.info('Passphrase accepted; opening timer')
            onContinue()
          }}
        >
          <input
            aria-label="Passphrase"
            autoComplete="current-password"
            id="passphrase"
            name="passphrase"
            placeholder="Passphrase"
            required
            type="password"
          />

          <button className="continue-button" type="submit">
            <span>Continue</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
              <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" />
            </svg>
          </button>

          {loginError && (
            <p className="form-error" role="alert">
              {loginError}
            </p>
          )}
        </form>
      </div>
    </main>
  )
}

export default LoginPage