/**
 * 难度选择器组件
 * Three buttons for Easy / Medium / Hard
 */

import type { Difficulty } from '@/lib/sudoku/types'
import { DIFFICULTY_CONFIGS } from '@/lib/sudoku/types'
import { useGameStore } from '@/store/gameStore'

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

export function DifficultySelector() {
  const difficulty = useGameStore((s) => s.difficulty)
  const newGame = useGameStore((s) => s.newGame)
  const status = useGameStore((s) => s.status)

  return (
    <div className="flex items-center gap-2">
      {DIFFICULTIES.map((d) => {
        const config = DIFFICULTY_CONFIGS[d]
        const isActive = difficulty === d && status !== 'idle'

        return (
          <button
            key={d}
            type="button"
            onClick={() => newGame(d)}
            className={`
              px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer
              ${isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            {config.labelZh}
          </button>
        )
      })}
    </div>
  )
}
