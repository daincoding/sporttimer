import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  clearLogEntries,
  getLogEntries,
  LOG_LEVELS,
  subscribeToLogEntries,
  type LogEntry,
  type LogLevel,
} from '../lib/logger'
import './DebugConsole.css'

type LevelFilter = LogLevel | 'all'

function formatDetail(detail: unknown): string {
  if (detail instanceof Error) {
    return `${detail.name}: ${detail.message}`
  }

  if (typeof detail === 'string') {
    return detail
  }

  try {
    return JSON.stringify(detail) ?? String(detail)
  } catch {
    return String(detail)
  }
}

function DebugConsole() {
  const [isOpen, setIsOpen] = useState(false)
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const entries = useSyncExternalStore(subscribeToLogEntries, getLogEntries, getLogEntries)
  const categories = useMemo(
    () => [...new Set(entries.map((entry) => entry.scope))].sort(),
    [entries],
  )
  const filteredEntries = entries.filter(
    (entry) =>
      (levelFilter === 'all' || entry.level === levelFilter) &&
      (categoryFilter === 'all' || entry.scope === categoryFilter),
  )

  useEffect(() => {
    if (!isOpen) {
      return
    }

    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  return (
    <>
      <button
        aria-label={isOpen ? 'Close debug console' : 'Open debug console'}
        aria-expanded={isOpen}
        className="debug-console-trigger"
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path d="m5 7 4 5-4 5m7 0h7M3.5 3.5h17v17h-17z" />
        </svg>
      </button>

      {isOpen && (
        <div
          className="debug-console-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsOpen(false)
            }
          }}
        >
          <section
            aria-labelledby="debug-console-title"
            aria-modal="true"
            className="debug-console-panel"
            role="dialog"
          >
            <header className="debug-console-header">
              <div>
                <p className="debug-console-eyebrow">SESSION DIAGNOSTICS</p>
                <h2 id="debug-console-title">Console</h2>
              </div>
              <div className="debug-console-actions">
                <button
                  className="debug-console-clear"
                  onClick={() => {
                    clearLogEntries()
                    setLevelFilter('all')
                    setCategoryFilter('all')
                  }}
                  type="button"
                >
                  Clear
                </button>
                <button
                  aria-label="Close debug console"
                  className="debug-console-close"
                  onClick={() => setIsOpen(false)}
                  ref={closeButtonRef}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                    <path d="m5 5 10 10M15 5 5 15" />
                  </svg>
                </button>
              </div>
            </header>

            <div className="debug-console-filters">
              <label>
                Level
                <select
                  aria-label="Filter by level"
                  onChange={(event) => setLevelFilter(event.target.value as LevelFilter)}
                  value={levelFilter}
                >
                  <option value="all">All levels</option>
                  {LOG_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Category
                <select
                  aria-label="Filter by category"
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  value={categoryFilter}
                >
                  <option value="all">All categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="debug-console-summary" aria-live="polite">
              Showing {filteredEntries.length} of {entries.length} messages
            </div>

            <div className="debug-console-entries">
              {filteredEntries.length > 0 ? (
                <ul>
                  {filteredEntries.map((entry: LogEntry) => (
                    <li className="debug-console-entry" key={entry.id}>
                      <div className="debug-console-entry-meta">
                        <span className={`debug-console-level debug-console-level--${entry.level}`}>
                          {entry.level}
                        </span>
                        <span className="debug-console-category">{entry.scope}</span>
                        <time dateTime={new Date(entry.timestamp).toISOString()}>
                          {new Date(entry.timestamp).toLocaleTimeString()}
                        </time>
                      </div>
                      <p>{entry.details.map(formatDetail).join(' ')}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="debug-console-empty">No messages match these filters.</p>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default DebugConsole