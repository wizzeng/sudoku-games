/**
 * 计时器显示组件
 * Displays elapsed time in MM:SS format
 */

import { useGameStore } from '@/store/gameStore'
import { useTimer } from '@/hooks/useTimer'

/** 格式化秒数为 MM:SS */
export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function Timer() {
  useTimer()
  const elapsedTime = useGameStore((s) => s.elapsedTime)
  const status = useGameStore((s) => s.status)

  return (
    <div className="flex items-center gap-1.5 text-gray-600 font-mono" aria-label="Timer">
      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className={`text-lg ${status === 'won' ? 'text-green-600' : ''}`}>
        {formatTime(elapsedTime)}
      </span>
    </div>
  )
}
