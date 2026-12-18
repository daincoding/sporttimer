import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearLogEntries, createLogger, getLogEntries, subscribeToLogEntries } from './logger'

describe('createLogger', () => {
  beforeEach(() => {
    clearLogEntries()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    clearLogEntries()
  })

  it('writes scoped debug details in development', () => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined)

    createLogger('timer').debug('round started', { round: 1 })

    expect(debug).toHaveBeenCalledWith('[sporttimer:timer]', 'round started', { round: 1 })
  })

  it('writes scoped logs in production', () => {
    vi.stubEnv('DEV', false)
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined)

    createLogger('timer').debug('round started')

    expect(debug).toHaveBeenCalledWith('[sporttimer:timer]', 'round started')
    expect(getLogEntries()).toEqual([
      expect.objectContaining({
        level: 'debug',
        scope: 'timer',
        details: ['round started'],
      }),
    ])
  })

  it('publishes scoped log entries to subscribers', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeToLogEntries(listener)

    createLogger('login').info('view loaded')

    expect(getLogEntries()).toEqual([
      expect.objectContaining({
        level: 'info',
        scope: 'login',
        details: ['view loaded'],
      }),
    ])
    expect(listener).toHaveBeenCalledOnce()

    unsubscribe()
  })
})