import { useCallback, useEffect, useRef } from 'react'
import { TIMER_SOUND_PATHS } from '../constants/timer'
import { createLogger } from '../lib/logger'
import type { TimerSnapshot } from '../types/timer'

const logger = createLogger('timer-audio')
type TimerSound = keyof typeof TIMER_SOUND_PATHS

export function useTimerSounds(snapshot: TimerSnapshot | null, isPaused: boolean) {
  const audioElements = useRef<Partial<Record<TimerSound, HTMLAudioElement>>>({})
  const unavailableSounds = useRef(new Set<TimerSound>())
  const previousSnapshot = useRef<TimerSnapshot | null>(null)
  const lastBeepKey = useRef('')

  const getAudioElement = useCallback((sound: TimerSound) => {
    const existingElement = audioElements.current[sound]

    if (existingElement) {
      return existingElement
    }

    if (typeof Audio === 'undefined') {
      throw new Error('Audio playback is not available in this browser')
    }

    const audio = new Audio(TIMER_SOUND_PATHS[sound])
    audio.preload = 'auto'
    audioElements.current[sound] = audio
    return audio
  }, [])

  const markSoundUnavailable = useCallback((sound: TimerSound, error: unknown) => {
    if (unavailableSounds.current.has(sound)) {
      return
    }

    unavailableSounds.current.add(sound)
    logger.warn('Timer sound could not play', sound, error)
  }, [])

  const prepareSounds = useCallback(() => {
    const sounds = Object.keys(TIMER_SOUND_PATHS) as TimerSound[]

    sounds.forEach((sound) => {
      if (unavailableSounds.current.has(sound)) {
        return
      }

      try {
        getAudioElement(sound).load()
      } catch (error) {
        markSoundUnavailable(sound, error)
      }
    })
  }, [getAudioElement, markSoundUnavailable])

  const playSound = useCallback(
    (sound: TimerSound) => {
      if (unavailableSounds.current.has(sound)) {
        return
      }

      try {
        const audio = getAudioElement(sound)
        audio.currentTime = 0
        const playback = audio.play()

        if (playback && typeof playback.catch === 'function') {
          void playback.catch((error: unknown) => markSoundUnavailable(sound, error))
        }
      } catch (error) {
        markSoundUnavailable(sound, error)
      }
    },
    [getAudioElement, markSoundUnavailable],
  )

  const resetCueTracking = useCallback(() => {
    previousSnapshot.current = null
    lastBeepKey.current = ''
    unavailableSounds.current.clear()
  }, [])

  useEffect(() => {
    if (isPaused) {
      return
    }

    const previous = previousSnapshot.current

    if (!snapshot) {
      if (previous?.phase === 'work') {
        playSound('repetitionEnd')
      }

      previousSnapshot.current = null
      lastBeepKey.current = ''
      return
    }

    const enteredWork =
      snapshot.phase === 'work' &&
      (previous === null || previous.phase !== 'work' || previous.round !== snapshot.round)
    const finishedWork =
      previous?.phase === 'work' &&
      (snapshot.phase !== 'work' || previous.round !== snapshot.round)

    if (finishedWork) {
      playSound('repetitionEnd')
    }

    if (enteredWork) {
      playSound('repetitionStart')
    }

    if (snapshot.secondsRemaining <= 5) {
      const beepKey = `${snapshot.phase}:${snapshot.round}:${snapshot.secondsRemaining}`

      if (lastBeepKey.current !== beepKey) {
        playSound('finalSecondsBeep')
        lastBeepKey.current = beepKey
      }
    }

    previousSnapshot.current = snapshot
  }, [isPaused, playSound, snapshot])

  return { prepareSounds, resetCueTracking }
}