import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { validateLoginPassphrase } from './loginCredentials'

describe('validateLoginPassphrase', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_LOGIN_PASSWORD', 'current-test-passphrase')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('accepts the configured passphrase', () => {
    expect(validateLoginPassphrase('current-test-passphrase')).toBe('accepted')
  })

  it('requires an exact passphrase match', () => {
    expect(validateLoginPassphrase('wrong-passphrase')).toBe('rejected')
    expect(validateLoginPassphrase(' current-test-passphrase')).toBe('rejected')
    expect(validateLoginPassphrase('current-test-passphrase ')).toBe('rejected')
  })

  it('reports when no passphrase is configured', () => {
    vi.stubEnv('VITE_LOGIN_PASSWORD', '')

    expect(validateLoginPassphrase('current-test-passphrase')).toBe('not-configured')
  })
})