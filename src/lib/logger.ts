export const LOG_LEVELS = ['debug', 'info', 'warn', 'error'] as const

export type LogLevel = (typeof LOG_LEVELS)[number]

export type LogEntry = {
  id: number
  timestamp: number
  level: LogLevel
  scope: string
  details: readonly unknown[]
}

type Logger = Record<LogLevel, (...details: unknown[]) => void>
type LogListener = () => void

const MAX_LOG_ENTRIES = 300
const listeners = new Set<LogListener>()
let logEntries: LogEntry[] = []
let nextEntryId = 1

export function getLogEntries(): readonly LogEntry[] {
  return logEntries
}

export function subscribeToLogEntries(listener: LogListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function clearLogEntries(): void {
  if (logEntries.length === 0) {
    return
  }

  logEntries = []
  listeners.forEach((listener) => listener())
}

export function createLogger(scope: string): Logger {
  const write = (level: LogLevel, ...details: unknown[]) => {
    if (!import.meta.env.DEV) {
      return
    }

    logEntries = [
      ...logEntries,
      { id: nextEntryId++, timestamp: Date.now(), level, scope, details },
    ].slice(-MAX_LOG_ENTRIES)
    listeners.forEach((listener) => listener())
    console[level](`[sporttimer:${scope}]`, ...details)
  }

  return {
    debug: (...details) => write('debug', ...details),
    info: (...details) => write('info', ...details),
    warn: (...details) => write('warn', ...details),
    error: (...details) => write('error', ...details),
  }
}