export type LoginValidationResult = 'accepted' | 'rejected' | 'not-configured'

export function validateLoginPassphrase(passphrase: string): LoginValidationResult {
  const configuredPassphrase = import.meta.env.VITE_LOGIN_PASSWORD ?? ''

  if (configuredPassphrase === '') {
    return 'not-configured'
  }

  return configuredPassphrase === passphrase ? 'accepted' : 'rejected'
}