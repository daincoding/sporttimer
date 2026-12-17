export type LoginValidationResult = 'accepted' | 'rejected' | 'not-configured'

export function validateLoginCredentials(
  username: string,
  password: string,
): LoginValidationResult {
  const configuredAccounts = [
    {
      username: import.meta.env.VITE_LOGIN_JENS_USERNAME ?? '',
      password: import.meta.env.VITE_LOGIN_JENS_PASSWORD ?? '',
    },
    {
      username: import.meta.env.VITE_LOGIN_ALEX_USERNAME ?? '',
      password: import.meta.env.VITE_LOGIN_ALEX_PASSWORD ?? '',
    },
  ].filter((account) => account.username !== '' && account.password !== '')

  if (configuredAccounts.length === 0) {
    return 'not-configured'
  }

  return configuredAccounts.some(
    (account) => account.username === username && account.password === password,
  )
    ? 'accepted'
    : 'rejected'
}