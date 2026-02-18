/**
 * 数独求解器
 * Sudoku solver using backtracking algorithm with solution counting
 */

import type { Board, CellValue, Position } from './types'
import { BOARD_SIZE, BOX_SIZE, cloneBoard } from './types'

/**
 * 检查在指定位置放置数字是否合法
 * Check if placing a number at (row, col) is valid
 */
export function isValidPlacement(
  board: Board,
  row: number,
  col: number,
  num: number,
): boolean {
  // 检查行约束 — check row
  for (let c = 0; c < BOARD_SIZE; c++) {
    if (board[row][c] === num) return false
  }

  // 检查列约束 — check column
  for (let r = 0; r < BOARD_SIZE; r++) {
    if (board[r][col] === num) return false
  }

  // 检查 3x3 宫格约束 — check box
  const boxStartRow = Math.floor(row / BOX_SIZE) * BOX_SIZE
  const boxStartCol = Math.floor(col / BOX_SIZE) * BOX_SIZE
  for (let r = boxStartRow; r < boxStartRow + BOX_SIZE; r++) {
    for (let c = boxStartCol; c < boxStartCol + BOX_SIZE; c++) {
      if (board[r][c] === num) return false
    }
  }

  return true
}

/**
 * 查找下一个空格
 * Find the next empty cell (value === 0)
 */
export function findEmpty(board: Board): Position | null {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === 0) {
        return { row, col }
      }
    }
  }
  return null
}

/**
 * 求解数独，返回一个解或 null
 * Solve the Sudoku puzzle, return a solution or null if unsolvable
 */
export function solve(board: Board): Board | null {
  const copy = cloneBoard(board)
  if (solveInPlace(copy)) {
    return copy
  }
  return null
}

/**
 * 原地求解（内部方法，会修改传入的棋盘）
 * In-place backtracking solver
 */
function solveInPlace(board: Board): boolean {
  const empty = findEmpty(board)
  if (!empty) return true // 所有格子已填满，解找到

  const { row, col } = empty
  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(board, row, col, num)) {
      board[row][col] = num as CellValue
      if (solveInPlace(board)) return true
      board[row][col] = 0 // 回溯
    }
  }
  return false
}

/**
 * 统计解的数量，达到 limit 时提前终止
 * Count solutions up to a limit (for uniqueness verification)
 *
 * @param board - 当前棋盘
 * @param limit - 最大计数限制（默认为 2，用于判断唯一性）
 * @returns 找到的解的数量（不超过 limit）
 */
export function countSolutions(board: Board, limit: number = 2): number {
  const copy = cloneBoard(board)
  return countSolutionsInPlace(copy, limit)
}

/**
 * 原地统计解数量（内部递归方法）
 */
function countSolutionsInPlace(board: Board, limit: number): number {
  const empty = findEmpty(board)
  if (!empty) return 1

  const { row, col } = empty
  let count = 0

  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(board, row, col, num)) {
      board[row][col] = num as CellValue
      count += countSolutionsInPlace(board, limit - count)
      board[row][col] = 0
      if (count >= limit) break // 提前终止
    }
  }

  return count
}
