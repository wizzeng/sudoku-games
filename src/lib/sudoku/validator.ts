/**
 * 数独验证器
 * Board and move validation utilities
 */

import type { Board, CellValue, Position } from './types'
import { BOARD_SIZE, BOX_SIZE } from './types'

/**
 * 检查在指定位置放置数字是否合法（不与当前棋盘已有数字冲突）
 * Check if placing value at (row, col) doesn't conflict with existing numbers
 */
export function isValidMove(
  board: Board,
  row: number,
  col: number,
  value: CellValue,
): boolean {
  if (value === 0) return true

  // 检查行 — check row
  for (let c = 0; c < BOARD_SIZE; c++) {
    if (c !== col && board[row][c] === value) return false
  }

  // 检查列 — check column
  for (let r = 0; r < BOARD_SIZE; r++) {
    if (r !== row && board[r][col] === value) return false
  }

  // 检查 3x3 宫格 — check box
  const boxStartRow = Math.floor(row / BOX_SIZE) * BOX_SIZE
  const boxStartCol = Math.floor(col / BOX_SIZE) * BOX_SIZE
  for (let r = boxStartRow; r < boxStartRow + BOX_SIZE; r++) {
    for (let c = boxStartCol; c < boxStartCol + BOX_SIZE; c++) {
      if (r !== row && c !== col && board[r][c] === value) return false
    }
  }

  return true
}

/**
 * 获取与指定位置和值冲突的所有格子坐标
 * Get all cell positions that conflict with placing value at (row, col)
 */
export function getConflicts(
  board: Board,
  row: number,
  col: number,
  value: CellValue,
): Position[] {
  if (value === 0) return []

  const conflicts: Position[] = []

  // 行冲突
  for (let c = 0; c < BOARD_SIZE; c++) {
    if (c !== col && board[row][c] === value) {
      conflicts.push({ row, col: c })
    }
  }

  // 列冲突
  for (let r = 0; r < BOARD_SIZE; r++) {
    if (r !== row && board[r][col] === value) {
      conflicts.push({ row: r, col })
    }
  }

  // 宫格冲突（避免与行/列重复）
  const boxStartRow = Math.floor(row / BOX_SIZE) * BOX_SIZE
  const boxStartCol = Math.floor(col / BOX_SIZE) * BOX_SIZE
  for (let r = boxStartRow; r < boxStartRow + BOX_SIZE; r++) {
    for (let c = boxStartCol; c < boxStartCol + BOX_SIZE; c++) {
      if (r !== row && c !== col && board[r][c] === value) {
        // 避免重复：只添加不在同行或同列的格子
        if (r !== row && c !== col) {
          conflicts.push({ row: r, col: c })
        }
      }
    }
  }

  return conflicts
}

/**
 * 检查棋盘是否已全部填满（没有空格）
 */
export function isBoardComplete(board: Board): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 0) return false
    }
  }
  return true
}

/**
 * 检查当前棋盘是否与解答完全一致
 */
export function isBoardCorrect(board: Board, solution: Board): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] !== solution[r][c]) return false
    }
  }
  return true
}
