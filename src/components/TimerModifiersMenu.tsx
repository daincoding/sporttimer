import { useEffect, useRef, useState } from 'react'
import { TIMER_COPY } from '../constants/timer'
import type { TimerModifiers } from '../types/timer'

type TimerModifiersMenuProps = {
  modifiers: TimerModifiers
  onChange: (modifiers: TimerModifiers) => void
}

const MODIFIER_OPTIONS = [
  {
    key: 'jens',
    label: TIMER_COPY.jensModifierLabel,
    description: TIMER_COPY.jensModifierDescription,
  },
  {
    key: 'ralf',
    label: TIMER_COPY.ralfModifierLabel,
    description: TIMER_COPY.ralfModifierDescription,
  },
  {
    key: 'alex',
    label: TIMER_COPY.alexModifierLabel,
    description: TIMER_COPY.alexModifierDescription,
  },
] as const

function TimerModifiersMenu({ modifiers, onChange }: TimerModifiersMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeInfo, setActiveInfo] = useState<keyof TimerModifiers | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const infoPopupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) {
        return
      }

      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false)
        setActiveInfo(null)
        return
      }

      if (!infoPopupRef.current?.contains(event.target)) {
        setActiveInfo(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        setActiveInfo(null)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className="timer-modifiers" ref={menuRef}>
      <button
        aria-controls={isOpen ? 'timer-modifiers-options' : undefined}
        aria-expanded={isOpen}
        aria-label={TIMER_COPY.modifiersLabel}
        className="timer-modifiers-button"
        onClick={() => {
          setIsOpen((open) => !open)
          setActiveInfo(null)
        }}
        ref={menuButtonRef}
        type="button"
      >
        <span aria-hidden="true">☰</span>
      </button>

      {isOpen && (
        <div
          className="timer-modifiers-options"
          id="timer-modifiers-options"
          role="group"
          aria-label={TIMER_COPY.modifiersLabel}
        >
          {MODIFIER_OPTIONS.map((modifier) => {
            const infoIsOpen = activeInfo === modifier.key
            const inputId = `timer-modifier-${modifier.key}`
            const infoId = `${inputId}-info`

            return (
              <div className="timer-modifier-option" key={modifier.key}>
                <input
                  checked={modifiers[modifier.key]}
                  id={inputId}
                  onChange={(event) => {
                    const isChecked = event.currentTarget.checked
                    onChange({
                      jens: isChecked && modifier.key === 'jens',
                      ralf: isChecked && modifier.key === 'ralf',
                      alex: isChecked && modifier.key === 'alex',
                    })
                  }}
                  type="checkbox"
                />
                <label htmlFor={inputId}>
                  <strong>{modifier.label}</strong>
                </label>
                <div
                  className="timer-modifier-info"
                  ref={infoIsOpen ? infoPopupRef : null}
                >
                  <button
                    aria-controls={infoIsOpen ? infoId : undefined}
                    aria-describedby={infoIsOpen ? infoId : undefined}
                    aria-expanded={infoIsOpen}
                    aria-label={`Information about ${modifier.label}`}
                    className="timer-modifier-info-button"
                    onClick={() => setActiveInfo(infoIsOpen ? null : modifier.key)}
                    type="button"
                  >
                    <span aria-hidden="true">i</span>
                  </button>
                  {infoIsOpen && (
                    <span className="timer-modifier-info-popup" id={infoId} role="tooltip">
                      {modifier.description}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default TimerModifiersMenu