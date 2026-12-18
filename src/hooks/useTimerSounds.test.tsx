import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearLogEntries, getLogEntries } from '../lib/logger'
import type { TimerSnapshot } from '../types/timer'
import { useTimerSounds } from './useTimerSounds'

const audioInstances: MockAudio[] = []
const playedSoundFiles: string[] = []
let playbackFails = false

class MockAudio {
  currentTime = 0
  preload = ''
  load = vi.fn()
  play = vi.fn(() => {
    playedSoundFiles.push(this.src)
    return playbackFails ? Promise.reject(new Error('Audio unavailable')) : Promise.resolve()
  })
  readonly src: string

  constructor(src: string) {
    this.src = src
    audioInstances.push(this)
  }
}

function makeSnapshot(
  phase: TimerSnapshot['phase'],
  secondsRemaining: number,
  round = 1,
): TimerSnapshot {
  return { phase, secondsRemaining, round, progress: 0 }
}

function playedFiles() {
  return playedSoundFiles
}

describe('useTimerSounds', () => {
  afterEach(() => {
    audioInstances.length = 0
    playedSoundFiles.length = 0
    playbackFails = false
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    clearLogEntries()
  })

  it('plays the whistle at each repetition, beeps each of the last five seconds, and rings at repetition end', () => {
    vi.stubGlobal('Audio', MockAudio)
    const initialProps: { snapshot: TimerSnapshot | null } = { snapshot: null }
    const { result, rerender } = renderHook(
      ({ snapshot }: { snapshot: TimerSnapshot | null }) => useTimerSounds(snapshot, false),
      { initialProps },
    )

    act(() => result.current.prepareSounds())
    rerender({ snapshot: makeSnapshot('countdown', 1) })
    rerender({ snapshot: makeSnapshot('work', 30) })
    rerender({ snapshot: makeSnapshot('work', 30) })
    rerender({ snapshot: makeSnapshot('work', 5) })
    rerender({ snapshot: makeSnapshot('work', 5) })
    rerender({ snapshot: makeSnapshot('work', 4) })
    rerender({ snapshot: makeSnapshot('break', 5) })
    rerender({ snapshot: makeSnapshot('break', 4) })
    rerender({ snapshot: makeSnapshot('work', 30, 2) })
    rerender({ snapshot: null })

    expect(playedFiles()).toEqual([
      '/sounds/final-seconds-beep.mp3',
      '/sounds/sport-whistle.mp3',
      '/sounds/final-seconds-beep.mp3',
      '/sounds/final-seconds-beep.mp3',
      '/sounds/repetition-complete.mp3',
      '/sounds/final-seconds-beep.mp3',
      '/sounds/final-seconds-beep.mp3',
      '/sounds/sport-whistle.mp3',
      '/sounds/repetition-complete.mp3',
    ])
  })

  it('beeps once for each second of the initial countdown', () => {
    vi.stubGlobal('Audio', MockAudio)
    const initialProps: { snapshot: TimerSnapshot | null } = { snapshot: null }
    const { rerender } = renderHook(
      ({ snapshot }: { snapshot: TimerSnapshot | null }) => useTimerSounds(snapshot, false),
      { initialProps },
    )

    for (let secondsRemaining = 5; secondsRemaining >= 1; secondsRemaining -= 1) {
      rerender({ snapshot: makeSnapshot('countdown', secondsRemaining) })
    }

    expect(playedFiles()).toEqual(Array(5).fill('/sounds/final-seconds-beep.mp3'))
  })

  it('beeps on each decimal countdown tick added by Jens', () => {
    vi.stubGlobal('Audio', MockAudio)
    const initialProps: { snapshot: TimerSnapshot | null } = { snapshot: null }
    const { rerender } = renderHook(
      ({ snapshot }: { snapshot: TimerSnapshot | null }) => useTimerSounds(snapshot, false),
      { initialProps },
    )

    rerender({ snapshot: makeSnapshot('work', 1) })
    rerender({ snapshot: makeSnapshot('work', 0.9) })
    rerender({ snapshot: makeSnapshot('work', 0.8) })

    expect(playedFiles()).toEqual([
      '/sounds/sport-whistle.mp3',
      '/sounds/final-seconds-beep.mp3',
      '/sounds/final-seconds-beep.mp3',
      '/sounds/final-seconds-beep.mp3',
    ])
  })

  it('defers cues while paused and resumes from the current phase', () => {
    vi.stubGlobal('Audio', MockAudio)
    const { rerender } = renderHook(
      ({ snapshot, isPaused }: { snapshot: TimerSnapshot | null; isPaused: boolean }) =>
        useTimerSounds(snapshot, isPaused),
      { initialProps: { snapshot: makeSnapshot('work', 6), isPaused: false } },
    )

    rerender({ snapshot: makeSnapshot('work', 5), isPaused: true })
    expect(playedFiles()).toEqual(['/sounds/sport-whistle.mp3'])

    rerender({ snapshot: makeSnapshot('work', 5), isPaused: false })
    expect(playedFiles()).toEqual([
      '/sounds/sport-whistle.mp3',
      '/sounds/final-seconds-beep.mp3',
    ])
  })

  it('does not ring when cue tracking is reset before a stopped repetition disappears', () => {
    vi.stubGlobal('Audio', MockAudio)
    const { result, rerender } = renderHook(
      ({ snapshot }: { snapshot: TimerSnapshot | null }) => useTimerSounds(snapshot, false),
      { initialProps: { snapshot: makeSnapshot('work', 10) as TimerSnapshot | null } },
    )

    act(() => result.current.resetCueTracking())
    rerender({ snapshot: null })

    expect(playedFiles()).toEqual(['/sounds/sport-whistle.mp3'])
  })

  it('logs a failed sound once and keeps later timer updates safe', async () => {
    vi.stubGlobal('Audio', MockAudio)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    playbackFails = true
    const initialProps: { snapshot: TimerSnapshot | null } = { snapshot: null }
    const { rerender } = renderHook(
      ({ snapshot }: { snapshot: TimerSnapshot | null }) => useTimerSounds(snapshot, false),
      { initialProps },
    )

    rerender({ snapshot: makeSnapshot('break', 5) })
    await act(async () => Promise.resolve())
    rerender({ snapshot: makeSnapshot('break', 4) })
    await act(async () => Promise.resolve())

    expect(getLogEntries()).toContainEqual(
      expect.objectContaining({
        level: 'warn',
        scope: 'timer-audio',
        details: expect.arrayContaining(['Timer sound could not play', 'finalSecondsBeep']),
      }),
    )
    expect(warn).toHaveBeenCalledTimes(1)
    expect(audioInstances[0].play).toHaveBeenCalledTimes(1)
  })
})