import { useEffect, useRef, useState } from 'react'
import { createLogger } from '../lib/logger'
import { validateLoginCredentials } from '../validations/loginCredentials'
import './LoginPage.css'

const logger = createLogger('login')

type LoginPageProps = {
  onContinue: (username: string) => void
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
      <section className="login-panel" aria-labelledby="welcome-heading">
        <header className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="21" r="11.5" />
              <path d="M20 14.5v7l4.5 2.5M16.5 5.5h7M20 5.5v3" />
            </svg>
          </div>
          <span>Sporttimer</span>
        </header>

        <div className="login-copy">
          <p className="eyebrow">A MOMENT FOR YOU</p>
          <h1 id="welcome-heading">Find your rhythm.</h1>
          <p className="intro-text">Make room for movement, one round at a time.</p>
        </div>

        <form
          aria-label="Sign in"
          className="login-form"
          onSubmit={(event) => {
            event.preventDefault()

            const formData = new FormData(event.currentTarget)
            const result = validateLoginCredentials(
              String(formData.get('username') ?? ''),
              String(formData.get('password') ?? ''),
            )

            if (result === 'not-configured') {
              setLoginError('Sign-in is not configured for this build. Ask the project owner.')
              logger.warn('Sign-in unavailable because credentials are not configured')
              return
            }

            if (result === 'rejected') {
              setLoginError('Name or password is incorrect.')
              logger.warn('Sign-in rejected')
              return
            }

            setLoginError('')
            logger.info('Prototype credentials accepted; opening timer')
            onContinue(String(formData.get('username') ?? '').trim())
          }}
        >
          <div className="form-heading">
            <h2>Sign in</h2>
            <p>Welcome back to your training space.</p>
          </div>

          <div className="field-group">
            <label htmlFor="username">Name</label>
            <input
              autoComplete="username"
              id="username"
              name="username"
              placeholder="Jens"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="password">Password</label>
            <input
              autoComplete="current-password"
              id="password"
              name="password"
              placeholder="Enter your password"
              required
              type="password"
            />
          </div>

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

          <p className="form-notice" aria-live="polite">
            Prototype only: configured credentials are included in this browser app and are not
            secure access control.
          </p>
        </form>

        <footer className="login-footer">
          <span className="status-dot" aria-hidden="true" />
          <span>Private project · Work in progress</span>
        </footer>
      </section>
    </main>
  )
}

export default LoginPage