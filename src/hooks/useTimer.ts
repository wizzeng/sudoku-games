/**
 * 计时器 Hook
 * Manages a 1-second interval that ticks the game store timer
 */

import { useEffect, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'

export function useTimer() {
  const status = useGameStore((s) => s.status)
  const tick = useGameStore((s) => s.tick)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (status === 'playing') {
      intervalRef.current = setInterval(() => {
        tick()
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [status, tick])
}
