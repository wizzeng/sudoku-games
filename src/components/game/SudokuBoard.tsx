/**
 * 数独棋盘组件
 * 9x9 grid with 3x3 box borders, keyboard support
 */

import { useCallback, useEffect } from 'react'
import { Cell } from './Cell'
import { useGameStore } from '@/store/gameStore'
import { BOARD_SIZE } from '@/lib/sudoku/types'

export function SudokuBoard() {
  const selectedCell = useGameStore((s) => s.selectedCell)
  const selectCell = useGameStore((s) => s.selectCell)
  const setCellValue = useGameStore((s) => s.setCellValue)
  const clearCell = useGameStore((s) => s.clearCell)
  const undo = useGameStore((s) => s.undo)
  const redo = useGameStore((s) => s.redo)
  const status = useGameStore((s) => s.status)

  /** 键盘事件处理：数字键填数、方向键移动、Delete 清除 */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (status !== 'playing') return

      // 数字键 1-9
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault()
        setCellValue(parseInt(e.key))
        return
      }

      // Delete / Backspace 清除
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        clearCell()
        return
      }

      // Ctrl+Z 撤销, Ctrl+Shift+Z 或 Ctrl+Y 重做
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          redo()
        } else {
          undo()
        }
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault()
        redo()
        return
      }

      // 方向键移动选中格子
      if (!selectedCell) return
      const { row, col } = selectedCell
      let newRow = row
      let newCol = col

      switch (e.key) {
        case 'ArrowUp':
          newRow = Math.max(0, row - 1)
          break
        case 'ArrowDown':
          newRow = Math.min(BOARD_SIZE - 1, row + 1)
          break
        case 'ArrowLeft':
          newCol = Math.max(0, col - 1)
          break
        case 'ArrowRight':
          newCol = Math.min(BOARD_SIZE - 1, col + 1)
          break
        default:
          return
      }

      e.preventDefault()
      selectCell({ row: newRow, col: newCol })
    },
    [status, selectedCell, setCellValue, clearCell, undo, redo, selectCell],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div
      className="grid grid-cols-9 w-full max-w-[min(90vw,400px)] md:max-w-[450px] aspect-square mx-auto"
      role="grid"
      aria-label="Sudoku Board"
    >
      {Array.from({ length: BOARD_SIZE }, (_, row) =>
        Array.from({ length: BOARD_SIZE }, (_, col) => (
          <Cell key={`${row}-${col}`} row={row} col={col} />
        )),
      )}
    </div>
  )
}
