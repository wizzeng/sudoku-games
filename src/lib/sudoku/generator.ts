/**
 * 数独谜题生成器
 * Generates Sudoku puzzles with unique solutions at different difficulty levels
 *
 * 算法：
 * 1. 通过随机化回溯生成一个完整的有效棋盘
 * 2. 随机移除格子，每次移除后验证解的唯一性
 * 3. 根据难度配置控制保留数字的数量
 */

import type { Board, CellValue, Difficulty } from './types'
import { BOARD_SIZE, DIFFICULTY_CONFIGS, cloneBoard, createEmptyBoard } from './types'
import { countSolutions, isValidPlacement } from './solver'

/**
 * 随机打乱数组（Fisher-Yates 洗牌算法）
 */
function shuffle<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * 生成一个完整的有效数独棋盘
 * Generate a complete valid Sudoku board using randomized backtracking
 */
export function generateCompleteBoard(): Board {
  const board = createEmptyBoard()
  fillBoard(board)
  return board
}

/**
 * 递归填充棋盘（使用随机化回溯）
 */
function fillBoard(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === 0) {
        // 随机尝试 1-9
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
        for (const num of nums) {
          if (isValidPlacement(board, row, col, num)) {
            board[row][col] = num as CellValue
            if (fillBoard(board)) return true
            board[row][col] = 0
          }
        }
        return false // 所有数字都试过，触发回溯
      }
    }
  }
  return true // 所有格子都已填满
}

/**
 * 在指定范围内生成随机整数 [min, max]
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 生成指定难度的数独谜题
 * Generate a Sudoku puzzle with a unique solution at the given difficulty
 *
 * @returns puzzle（谜题棋盘）和 solution（完整解答）
 */
export function generatePuzzle(difficulty: Difficulty): {
  puzzle: Board
  solution: Board
} {
  const solution = generateCompleteBoard()
  const puzzle = cloneBoard(solution)
  const config = DIFFICULTY_CONFIGS[difficulty]

  // 目标保留的数字数量
  const targetGiven = randomInt(config.minGiven, config.maxGiven)
  // 需要移除的格子数量
  const targetRemove = BOARD_SIZE * BOARD_SIZE - targetGiven

  // 生成所有格子坐标并随机打乱
  const positions: Array<{ row: number; col: number }> = []
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      positions.push({ row, col })
    }
  }
  const shuffledPositions = shuffle(positions)

  let removed = 0
  for (const { row, col } of shuffledPositions) {
    if (removed >= targetRemove) break

    const backup = puzzle[row][col]
    puzzle[row][col] = 0

    // 验证移除后仍有唯一解
    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[row][col] = backup // 不能移除，恢复
    } else {
      removed++
    }
  }

  return { puzzle, solution }
}
