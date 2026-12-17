type LogLevel = 'debug' | 'info' | 'warn' | 'error'

type Logger = Record<LogLevel, (...details: unknown[]) => void>

export function createLogger(scope: string): Logger {
  const write = (level: LogLevel, ...details: unknown[]) => {
    if (!import.meta.env.DEV) {
      return
    }

    console[level](`[sporttimer:${scope}]`, ...details)
  }

  return {
    debug: (...details) => write('debug', ...details),
    info: (...details) => write('info', ...details),
    warn: (...details) => write('warn', ...details),
    error: (...details) => write('error', ...details),
  }
}