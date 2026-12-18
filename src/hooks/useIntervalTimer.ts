import { useCallback, useEffect, useState } from 'react'
import { TIMER_COPY } from '../constants/timer'
import { createLogger } from '../lib/logger'
import { createTimerPlan, getTimerSnapshot, isValidTimerSettings } from '../lib/timer'
import type { TimerModifiers, TimerPlan, TimerSettings, TimerSnapshot } from '../types/timer'

const logger = createLogger('timer')

type TimerState = {
  startedAt: number | null
  pausedAt: number | null
  plan: TimerPlan | null
  snapshot: TimerSnapshot | null
  error: string
}

const INITIAL_TIMER_STATE: TimerState = {
  startedAt: null,
  pausedAt: null,
  plan: null,
  snapshot: null,
  error: '',
}

export function useIntervalTimer(settings: TimerSettings, modifiers: TimerModifiers) {
  const [timerState, setTimerState] = useState(INITIAL_TIMER_STATE)

  const start = useCallback(() => {
    if (!isValidTimerSettings(settings)) {
      logger.warn('Timer start rejected because settings are invalid')
      setTimerState({ ...INITIAL_TIMER_STATE, error: TIMER_COPY.invalidSettings })
      return
    }

    try {
      const plan = createTimerPlan(settings, modifiers)
      const startedAt = Date.now()
      const snapshot = getTimerSnapshot(plan, startedAt, startedAt)

      if (!snapshot) {
        throw new Error('Timer did not enter its countdown phase')
      }

      logger.info('Timer started', modifiers)
      setTimerState({ startedAt, pausedAt: null, plan, snapshot, error: '' })
    } catch (error) {
      logger.error('Timer could not start', error)
      setTimerState({ ...INITIAL_TIMER_STATE, error: TIMER_COPY.timerError })
    }
  }, [modifiers, settings])

  const reset = useCallback(() => {
    logger.info('Timer reset')
    setTimerState(INITIAL_TIMER_STATE)
  }, [])

  const pause = useCallback(() => {
    if (timerState.startedAt === null || timerState.pausedAt !== null || !timerState.plan) {
      return
    }

    try {
      const pausedAt = Date.now()
      const snapshot = getTimerSnapshot(timerState.plan, timerState.startedAt, pausedAt)

      if (!snapshot) {
        logger.info('Timer completed')
        setTimerState(INITIAL_TIMER_STATE)
        return
      }

      logger.info('Timer paused')
      setTimerState((currentState) =>
        currentState.startedAt === timerState.startedAt && currentState.pausedAt === null
          ? { ...currentState, pausedAt, snapshot }
          : currentState,
      )
    } catch (error) {
      logger.error('Timer could not pause', error)
      setTimerState({ ...INITIAL_TIMER_STATE, error: TIMER_COPY.timerError })
    }
  }, [timerState.pausedAt, timerState.plan, timerState.startedAt])

  const resume = useCallback(() => {
    if (timerState.startedAt === null || timerState.pausedAt === null) {
      return
    }

    const resumedStartedAt = timerState.startedAt + Date.now() - timerState.pausedAt

    logger.info('Timer resumed')
    setTimerState((currentState) =>
      currentState.startedAt === timerState.startedAt && currentState.pausedAt === timerState.pausedAt
        ? { ...currentState, startedAt: resumedStartedAt, pausedAt: null }
        : currentState,
    )
  }, [timerState.pausedAt, timerState.startedAt])

  const stop = useCallback(() => {
    logger.info('Timer stopped')
    setTimerState(INITIAL_TIMER_STATE)
  }, [])

  useEffect(() => {
    if (timerState.startedAt === null || timerState.pausedAt !== null || !timerState.plan) {
      return
    }

    const startedAt = timerState.startedAt
    const plan = timerState.plan
    const intervalId = window.setInterval(() => {
      try {
        const snapshot = getTimerSnapshot(plan, startedAt, Date.now())

        if (!snapshot) {
          window.clearInterval(intervalId)
          logger.info('Timer completed')
          setTimerState(INITIAL_TIMER_STATE)
          return
        }

        setTimerState((currentState) =>
          currentState.startedAt === startedAt && currentState.pausedAt === null
            ? { ...currentState, snapshot, error: '' }
            : currentState,
        )
      } catch (error) {
        window.clearInterval(intervalId)
        logger.error('Timer update failed', error)
        setTimerState({ ...INITIAL_TIMER_STATE, error: TIMER_COPY.timerError })
      }
    }, 100)

    return () => window.clearInterval(intervalId)
  }, [timerState.pausedAt, timerState.plan, timerState.startedAt])

  return {
    error: timerState.error,
    isActive: timerState.snapshot !== null,
    isPaused: timerState.pausedAt !== null,
    pause,
    reset,
    resume,
    snapshot: timerState.snapshot,
    start,
    stop,
  }
}