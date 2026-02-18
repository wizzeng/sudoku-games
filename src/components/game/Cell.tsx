/**
 * 单个数独格子组件
 * Renders a single Sudoku cell with visual states:
 * - given (预置数字): bold text
 * - selected (选中): blue background
 * - sameNumber (相同数字高亮): light blue
 * - sameGroup (同行/列/宫): light gray
 * - error (错误): red text
 * - notes (笔记): 3x3 grid of small numbers
 */

import { useCallback } from 'react'
import { useGameStore } from '@/store/gameStore'
import type { Position } from '@/lib/sudoku/types'
import { BOX_SIZE } from '@/lib/sudoku/types'

interface CellProps {
  row: number
  col: number
}

export function Cell({ row, col }: CellProps) {
  const board = useGameStore((s) => s.board)
  const solution = useGameStore((s) => s.solution)
  const given = useGameStore((s) => s.given)
  const notes = useGameStore((s) => s.notes)
  const selectedCell = useGameStore((s) => s.selectedCell)
  const selectCell = useGameStore((s) => s.selectCell)
  const status = useGameStore((s) => s.status)

  const value = board[row][col]
  const isGiven = given[row][col]
  const cellNotes = notes[row][col]

  const isSelected = selectedCell?.row === row && selectedCell?.col === col

  // 是否在同一行/列/宫格
  const isSameGroup = selectedCell
    ? selectedCell.row === row ||
      selectedCell.col === col ||
      (Math.floor(selectedCell.row / BOX_SIZE) === Math.floor(row / BOX_SIZE) &&
        Math.floor(selectedCell.col / BOX_SIZE) === Math.floor(col / BOX_SIZE))
    : false

  // 是否是相同数字
  const selectedValue = selectedCell ? board[selectedCell.row][selectedCell.col] : 0
  const isSameNumber = value !== 0 && selectedValue !== 0 && value === selectedValue

  // 是否填错
  const isError = value !== 0 && !isGiven && status === 'playing' && value !== solution[row][col]

  // 3x3 宫格边框判断
  const isBoxRightBorder = (col + 1) % BOX_SIZE === 0 && col < 8
  const isBoxBottomBorder = (row + 1) % BOX_SIZE === 0 && row < 8

  const handleClick = useCallback(() => {
    selectCell({ row, col } as Position)
  }, [row, col, selectCell])

  // 背景色优先级: selected > sameNumber > sameGroup > default
  let bgClass = 'bg-white'
  if (isSelected) {
    bgClass = 'bg-blue-200'
  } else if (isSameNumber) {
    bgClass = 'bg-blue-100'
  } else if (isSameGroup) {
    bgClass = 'bg-gray-100'
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`
        flex items-center justify-center
        aspect-square cursor-pointer select-none
        border-gray-300 border-[0.5px]
        transition-colors duration-100
        ${bgClass}
        ${isBoxRightBorder ? 'border-r-gray-800 border-r-2' : ''}
        ${isBoxBottomBorder ? 'border-b-gray-800 border-b-2' : ''}
        ${row === 0 ? 'border-t-gray-800 border-t-2' : ''}
        ${col === 0 ? 'border-l-gray-800 border-l-2' : ''}
        ${row === 8 ? 'border-b-gray-800 border-b-2' : ''}
        ${col === 8 ? 'border-r-gray-800 border-r-2' : ''}
      `}
      aria-label={`Row ${row + 1}, Column ${col + 1}${value ? `, Value ${value}` : ', Empty'}`}
    >
      {value !== 0 ? (
        <span
          className={`
            text-sm sm:text-lg md:text-xl font-sans
            ${isGiven ? 'font-bold text-gray-900' : ''}
            ${!isGiven && !isError ? 'text-blue-600' : ''}
            ${isError ? 'text-red-500' : ''}
          `}
        >
          {value}
        </span>
      ) : cellNotes.size > 0 ? (
        <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-[1px]">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <span
              key={n}
              className="flex items-center justify-center text-[7px] sm:text-[9px] md:text-[10px] text-gray-500 leading-none"
            >
              {cellNotes.has(n) ? n : ''}
            </span>
          ))}
        </div>
      ) : null}
    </button>
  )
}
