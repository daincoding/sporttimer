import { afterEach, describe, expect, it, vi } from 'vitest'
import { createLogger } from './logger'

describe('createLogger', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it('writes scoped debug details in development', () => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined)

    createLogger('timer').debug('round started', { round: 1 })

    expect(debug).toHaveBeenCalledWith('[sporttimer:timer]', 'round started', { round: 1 })
  })

  it('does not write logs outside development', () => {
    vi.stubEnv('DEV', false)
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined)

    createLogger('timer').debug('round started')

    expect(debug).not.toHaveBeenCalled()
  })
})