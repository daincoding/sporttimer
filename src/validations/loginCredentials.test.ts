import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { validateLoginCredentials } from './loginCredentials'

describe('validateLoginCredentials', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_LOGIN_JENS_USERNAME', 'Jens')
    vi.stubEnv('VITE_LOGIN_JENS_PASSWORD', 'jens-test-secret')
    vi.stubEnv('VITE_LOGIN_ALEX_USERNAME', 'Alex')
    vi.stubEnv('VITE_LOGIN_ALEX_PASSWORD', 'alex-test-secret')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('accepts each configured username and password pair', () => {
    expect(validateLoginCredentials('Jens', 'jens-test-secret')).toBe('accepted')
    expect(validateLoginCredentials('Alex', 'alex-test-secret')).toBe('accepted')
  })

  it('rejects unknown users, incorrect passwords, and passwords paired with another user', () => {
    expect(validateLoginCredentials('Unknown', 'jens-test-secret')).toBe('rejected')
    expect(validateLoginCredentials('Jens', 'wrong-password')).toBe('rejected')
    expect(validateLoginCredentials('Jens', 'alex-test-secret')).toBe('rejected')
    expect(validateLoginCredentials('Alex', 'jens-test-secret')).toBe('rejected')
  })

  it('requires an exact username and password match', () => {
    expect(validateLoginCredentials('jens', 'jens-test-secret')).toBe('rejected')
    expect(validateLoginCredentials(' Jens', 'jens-test-secret')).toBe('rejected')
    expect(validateLoginCredentials('Jens', 'jens-test-secret ')).toBe('rejected')
  })

  it('reports when no complete account configuration is available', () => {
    vi.stubEnv('VITE_LOGIN_JENS_USERNAME', 'Jens')
    vi.stubEnv('VITE_LOGIN_JENS_PASSWORD', '')
    vi.stubEnv('VITE_LOGIN_ALEX_USERNAME', '')
    vi.stubEnv('VITE_LOGIN_ALEX_PASSWORD', '')

    expect(validateLoginCredentials('Jens', 'jens-test-secret')).toBe('not-configured')
  })
})