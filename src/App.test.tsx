import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { clearLogEntries, getLogEntries } from './lib/logger'

function renderApp() {
  return render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

function submitCredentials(username: string, password: string) {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: username } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } })
  fireEvent.submit(screen.getByRole('form', { name: 'Sign in' }))
}

describe('App', () => {
  beforeEach(() => {
    clearLogEntries()
    vi.stubEnv('VITE_LOGIN_JENS_USERNAME', 'Jens')
    vi.stubEnv('VITE_LOGIN_JENS_PASSWORD', 'jens-test-secret')
    vi.stubEnv('VITE_LOGIN_ALEX_USERNAME', 'Alex')
    vi.stubEnv('VITE_LOGIN_ALEX_PASSWORD', 'alex-test-secret')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    clearLogEntries()
  })

  it('renders the mobile-first sign-in form with the prototype security notice', () => {
    renderApp()

    expect(screen.getByRole('heading', { name: 'Find your rhythm.' })).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveAttribute('placeholder', 'Jens')
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(screen.getByText(/prototype only.*not secure access control/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open debug console' })).toBeInTheDocument()
  })

  it('opens the timer only for a matching configured account', () => {
    renderApp()
    submitCredentials('Alex', 'alex-test-secret')

    expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument()
    expect(getLogEntries()).toContainEqual(
      expect.objectContaining({
        level: 'info',
        scope: 'login',
        details: ['Prototype credentials accepted; opening timer preview'],
      }),
    )
  })

  it('rejects invalid credentials and logs a warning without submitted values', () => {
    renderApp()
    submitCredentials('Unknown user', 'wrong-test-secret')

    expect(screen.getByRole('alert')).toHaveTextContent('Name or password is incorrect.')
    expect(screen.queryByRole('heading', { name: 'Hello World' })).not.toBeInTheDocument()
    expect(getLogEntries()).toContainEqual(
      expect.objectContaining({
        level: 'warn',
        scope: 'login',
        details: ['Sign-in rejected'],
      }),
    )
    expect(JSON.stringify(getLogEntries())).not.toContain('Unknown user')
    expect(JSON.stringify(getLogEntries())).not.toContain('wrong-test-secret')
  })

  it('does not continue when no credentials are configured', () => {
    vi.stubEnv('VITE_LOGIN_JENS_USERNAME', '')
    vi.stubEnv('VITE_LOGIN_JENS_PASSWORD', '')
    vi.stubEnv('VITE_LOGIN_ALEX_USERNAME', '')
    vi.stubEnv('VITE_LOGIN_ALEX_PASSWORD', '')
    renderApp()
    submitCredentials('Jens', 'jens-test-secret')

    expect(screen.getByRole('alert')).toHaveTextContent(/sign-in is not configured/i)
    expect(screen.queryByRole('heading', { name: 'Hello World' })).not.toBeInTheDocument()
    expect(getLogEntries()).toContainEqual(
      expect.objectContaining({
        level: 'warn',
        scope: 'login',
        details: ['Sign-in unavailable because credentials are not configured'],
      }),
    )
  })

  it('shows login and timer logs and filters by level and category', () => {
    renderApp()
    submitCredentials('Jens', 'jens-test-secret')
    fireEvent.click(screen.getByRole('button', { name: 'Open debug console' }))

    expect(screen.getByRole('dialog', { name: 'Console' })).toBeInTheDocument()
    expect(screen.getByText('Login screen opened')).toBeInTheDocument()
    expect(screen.getByText('Prototype credentials accepted; opening timer preview')).toBeInTheDocument()
    expect(screen.getByText('Timer view opened')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'timer' } })
    expect(screen.getByText('Timer view opened')).toBeInTheDocument()
    expect(screen.queryByText('Login screen opened')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by level'), { target: { value: 'error' } })
    expect(screen.getByText('No messages match these filters.')).toBeInTheDocument()
  })
})