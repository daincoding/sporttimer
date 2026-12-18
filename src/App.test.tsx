import { StrictMode } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { clearLogEntries, getLogEntries } from './lib/logger'

const playedAudioFiles: string[] = []

class MockAudio {
  currentTime = 0
  preload = ''
  readonly src: string
  load = vi.fn()
  play = vi.fn(() => {
    playedAudioFiles.push(this.src)
    return Promise.resolve()
  })

  constructor(src: string) {
    this.src = src
  }
}

function renderApp() {
  return render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

function submitPassphrase(passphrase: string) {
  fireEvent.change(screen.getByLabelText('Passphrase'), { target: { value: passphrase } })
  fireEvent.submit(screen.getByRole('form', { name: 'Passphrase entry' }))
}

describe('App', () => {
  beforeEach(() => {
    clearLogEntries()
    playedAudioFiles.length = 0
    vi.stubGlobal('Audio', MockAudio)
    vi.stubEnv('VITE_LOGIN_PASSWORD', 'current-test-passphrase')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    clearLogEntries()
  })

  it('renders only the passphrase field and Continue on the login screen', () => {
    renderApp()

    expect(screen.getByLabelText('Passphrase')).toHaveAttribute('type', 'password')
    expect(screen.getByPlaceholderText('Passphrase')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.queryByText(/sporttimer|work in progress|prototype only/i)).not.toBeInTheDocument()
  })

  it('opens the timer for the configured passphrase and shows the fixed greeting', () => {
    renderApp()
    submitPassphrase('current-test-passphrase')

    expect(screen.getByRole('heading', { name: 'Hello Jens' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Timer Settings' })).toBeInTheDocument()
    expect(getLogEntries()).toContainEqual(
      expect.objectContaining({
        level: 'info',
        scope: 'login',
        details: ['Passphrase accepted; opening timer'],
      }),
    )
  })

  it('shows opt-in modifiers and restores their defaults with Reset', () => {
    renderApp()
    submitPassphrase('current-test-passphrase')

    const modifierMenuButton = screen.getByRole('button', { name: 'Fun modifiers' })
    expect(modifierMenuButton.closest('form')).toBeNull()
    expect(modifierMenuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('checkbox', { name: 'Jens Modifier' })).not.toBeInTheDocument()

    fireEvent.click(modifierMenuButton)
    const jensCheckbox = screen.getByRole('checkbox', { name: 'Jens Modifier' })
    const ralfCheckbox = screen.getByRole('checkbox', { name: 'Ralf Modifier' })
    const alexCheckbox = screen.getByRole('checkbox', { name: 'Alex Modifier' })
    const jensDescription =
      'Adds a random decimal countdown to the final second of each repetition.'

    expect(modifierMenuButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByText(jensDescription)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Information about Jens Modifier' }))
    expect(screen.getByRole('tooltip')).toHaveTextContent(jensDescription)
    fireEvent.pointerDown(ralfCheckbox)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()

    expect(jensCheckbox).not.toBeChecked()
    expect(ralfCheckbox).not.toBeChecked()
    expect(alexCheckbox).not.toBeChecked()

    fireEvent.click(jensCheckbox)
    expect(jensCheckbox).toBeChecked()
    fireEvent.click(alexCheckbox)
    expect(jensCheckbox).not.toBeChecked()
    expect(alexCheckbox).toBeChecked()
    fireEvent.click(ralfCheckbox)
    expect(jensCheckbox).not.toBeChecked()
    expect(ralfCheckbox).toBeChecked()
    expect(alexCheckbox).not.toBeChecked()
    fireEvent.click(ralfCheckbox)
    expect(jensCheckbox).not.toBeChecked()
    expect(ralfCheckbox).not.toBeChecked()
    expect(alexCheckbox).not.toBeChecked()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(modifierMenuButton).toHaveAttribute('aria-expanded', 'false')
    expect(modifierMenuButton).toHaveFocus()

    fireEvent.click(modifierMenuButton)
    fireEvent.pointerDown(document.body)
    expect(modifierMenuButton).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    fireEvent.click(modifierMenuButton)
    expect(screen.getByRole('checkbox', { name: /Jens Modifier/ })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Ralf Modifier/ })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Alex Modifier/ })).not.toBeChecked()
  })

  it('rejects invalid credentials and logs a warning without submitted values', () => {
    renderApp()
    submitPassphrase('wrong-test-passphrase')

    expect(screen.getByRole('alert')).toHaveTextContent('Passphrase is incorrect.')
    expect(screen.queryByRole('heading', { name: 'Hello Jens' })).not.toBeInTheDocument()
    expect(getLogEntries()).toContainEqual(
      expect.objectContaining({
        level: 'warn',
        scope: 'login',
        details: ['Sign-in rejected'],
      }),
    )
    expect(JSON.stringify(getLogEntries())).not.toContain('wrong-test-passphrase')
  })

  it('does not continue when no credentials are configured', () => {
    vi.stubEnv('VITE_LOGIN_PASSWORD', '')
    renderApp()
    submitPassphrase('current-test-passphrase')

    expect(screen.getByRole('alert')).toHaveTextContent(/sign-in is not configured/i)
    expect(screen.queryByRole('heading', { name: 'Hello Jens' })).not.toBeInTheDocument()
    expect(getLogEntries()).toContainEqual(
      expect.objectContaining({
        level: 'warn',
        scope: 'login',
        details: ['Sign-in unavailable because the passphrase is not configured'],
      }),
    )
  })

  it('shows login and timer logs and filters by level and category', () => {
    renderApp()
    submitPassphrase('current-test-passphrase')
    fireEvent.click(screen.getByRole('button', { name: 'Open debug console' }))

    expect(screen.getByRole('dialog', { name: 'Console' })).toBeInTheDocument()
    expect(screen.getByText('Login screen opened')).toBeInTheDocument()
    expect(screen.getByText('Passphrase accepted; opening timer')).toBeInTheDocument()
    expect(screen.getByText('Timer view opened')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'timer' } })
    expect(screen.getByText('Timer view opened')).toBeInTheDocument()
    expect(screen.queryByText('Login screen opened')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter by level'), { target: { value: 'error' } })
    expect(screen.getByText('No messages match these filters.')).toBeInTheDocument()
  })

  it('resets the sliders to the default timer settings', () => {
    renderApp()
    submitPassphrase('current-test-passphrase')

    fireEvent.change(screen.getByRole('slider', { name: /how many repeats/i }), {
      target: { value: '12' },
    })
    fireEvent.change(screen.getByRole('slider', { name: /seconds per repetition/i }), {
      target: { value: '45' },
    })
    fireEvent.change(screen.getByRole('slider', { name: /break between repetitions/i }), {
      target: { value: '20' },
    })

    expect(screen.getByRole('slider', { name: /how many repeats/i })).toHaveValue('12')
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))

    expect(screen.getByRole('slider', { name: /how many repeats/i })).toHaveValue('8')
    expect(screen.getByRole('slider', { name: /seconds per repetition/i })).toHaveValue('30')
    expect(screen.getByRole('slider', { name: /break between repetitions/i })).toHaveValue('10')
  })

  it('allows direct entry for every timer setting and enforces duration limits on blur', () => {
    renderApp()
    submitPassphrase('current-test-passphrase')

    fireEvent.change(screen.getByRole('spinbutton', { name: /how many repeats/i }), {
      target: { value: '12' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: /seconds per repetition/i }), {
      target: { value: '45' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: /break between repetitions/i }), {
      target: { value: '2' },
    })

    expect(screen.getByRole('slider', { name: /how many repeats/i })).toHaveValue('12')
    expect(screen.getByRole('slider', { name: /seconds per repetition/i })).toHaveValue('45')
    expect(screen.getByRole('slider', { name: /break between repetitions/i })).toHaveValue('10')

    fireEvent.blur(screen.getByRole('spinbutton', { name: /break between repetitions/i }))

    expect(screen.getByRole('spinbutton', { name: /break between repetitions/i })).toHaveValue(5)
    expect(screen.getByRole('slider', { name: /break between repetitions/i })).toHaveValue('5')
  })

  it('counts down, runs work and break phases, and returns to timer settings', async () => {
    vi.useFakeTimers()
    renderApp()
    submitPassphrase('current-test-passphrase')
    fireEvent.change(screen.getByRole('slider', { name: /how many repeats/i }), {
      target: { value: '2' },
    })
    fireEvent.change(screen.getByRole('slider', { name: /seconds per repetition/i }), {
      target: { value: '5' },
    })
    fireEvent.change(screen.getByRole('slider', { name: /break between repetitions/i }), {
      target: { value: '5' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))

    expect(screen.getByRole('timer')).toHaveTextContent('5')
    expect(screen.getByText('Get ready')).toBeInTheDocument()
    expect(screen.getByRole('timer').parentElement).toHaveClass('timer-session-display')
    expect(screen.getByText('Get ready').parentElement).toBe(screen.getByRole('timer').parentElement)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('5')
    expect(screen.getByText('Repetition')).toBeInTheDocument()
    expect(playedAudioFiles).toEqual([
      '/sounds/final-seconds-beep.mp3',
      '/sounds/sport-whistle.mp3',
      '/sounds/final-seconds-beep.mp3',
    ])

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })
    expect(screen.getByText('Break')).toBeInTheDocument()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })
    expect(screen.getByText('Repetition')).toBeInTheDocument()
    expect(screen.getByText('2 of 2')).toBeInTheDocument()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })
    expect(screen.getByRole('heading', { name: 'Timer Settings' })).toBeInTheDocument()
  })

  it('pauses and resumes the timer without losing time, and stops back at settings', async () => {
    vi.useFakeTimers()
    renderApp()
    submitPassphrase('current-test-passphrase')
    fireEvent.change(screen.getByRole('slider', { name: /how many repeats/i }), {
      target: { value: '1' },
    })
    fireEvent.change(screen.getByRole('slider', { name: /seconds per repetition/i }), {
      target: { value: '5' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('3')
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))

    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument()
    expect(screen.getByText('Paused')).toBeInTheDocument()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('3')

    fireEvent.click(screen.getByRole('button', { name: 'Resume' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000)
    })
    expect(screen.getByText('Repetition')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('5')

    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(screen.getByRole('heading', { name: 'Timer Settings' })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: /how many repeats/i })).toHaveValue('1')
    expect(screen.getByRole('slider', { name: /seconds per repetition/i })).toHaveValue('5')
  })
})