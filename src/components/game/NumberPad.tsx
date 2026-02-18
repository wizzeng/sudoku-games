/**
 * 数字键盘组件
 * Number pad (1-9 + erase) for input on mobile and desktop
 * Shows remaining count for each number
 */

import { useGameStore } from '@/store/gameStore'
import { BOARD_SIZE } from '@/lib/sudoku/types'

export function NumberPad() {
  const board = useGameStore((s) => s.board)
  const setCellValue = useGameStore((s) => s.setCellValue)
  const clearCell = useGameStore((s) => s.clearCell)
  const status = useGameStore((s) => s.status)

  /** 统计每个数字在棋盘上出现的次数 */
  const getCounts = () => {
    const counts: Record<number, number> = {}
    for (let n = 1; n <= 9; n++) counts[n] = 0
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const v = board[r][c]
        if (v !== 0) counts[v]++
      }
    }
    return counts
  }

  const counts = getCounts()
  const disabled = status !== 'playing'

  return (
    <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 w-full max-w-[min(90vw,400px)] md:max-w-[450px] mx-auto mt-3">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
        const remaining = 9 - (counts[num] || 0)
        const isComplete = remaining <= 0

        return (
          <button
            key={num}
            type="button"
            disabled={disabled || isComplete}
            onClick={() => setCellValue(num)}
            className={`
              flex flex-col items-center justify-center
              w-9 h-11 sm:w-10 sm:h-12 md:w-11 md:h-14
              rounded-lg border text-center transition-colors
              ${isComplete
                ? 'bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed'
                : 'bg-white text-gray-800 border-gray-300 hover:bg-blue-50 hover:border-blue-400 active:bg-blue-100 cursor-pointer'
              }
            `}
          >
            <span className="text-lg sm:text-xl font-semibold leading-none">{num}</span>
            <span className="text-[10px] text-gray-400 leading-none mt-0.5">{remaining}</span>
          </button>
        )
      })}

      {/* 擦除按钮 */}
      <button
        type="button"
        disabled={disabled}
        onClick={clearCell}
        className="flex items-center justify-center w-9 h-11 sm:w-10 sm:h-12 md:w-11 md:h-14 rounded-lg border bg-white text-gray-600 border-gray-300 hover:bg-red-50 hover:border-red-400 active:bg-red-100 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        aria-label="Erase"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414-6.414a2 2 0 011.414-.586H19a2 2 0 012 2v10a2 2 0 01-2 2h-8.172a2 2 0 01-1.414-.586L3 12z" />
        </svg>
      </button>
    </div>
  )
}
