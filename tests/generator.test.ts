import { describe, it, expect } from 'vitest'
import { generateCompleteBoard, generatePuzzle } from '../src/lib/sudoku/generator'
import { countSolutions } from '../src/lib/sudoku/solver'
import { BOARD_SIZE, DIFFICULTY_CONFIGS } from '../src/lib/sudoku/types'
import type { Difficulty } from '../src/lib/sudoku/types'

/**
 * 验证一个完整棋盘是否有效（每行/列/宫格都包含 1-9 各一次）
 */
function isValidCompleteBoard(board: number[][]): boolean {
  const expected = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9])

  // 检查每行
  for (let r = 0; r < 9; r++) {
    const rowSet = new Set(board[r])
    if (rowSet.size !== 9 || ![...expected].every((n) => rowSet.has(n))) return false
  }

  // 检查每列
  for (let c = 0; c < 9; c++) {
    const colSet = new Set<number>()
    for (let r = 0; r < 9; r++) colSet.add(board[r][c])
    if (colSet.size !== 9 || ![...expected].every((n) => colSet.has(n))) return false
  }

  // 检查每个 3x3 宫格
  for (let boxRow = 0; boxRow < 3; boxRow++) {
    for (let boxCol = 0; boxCol < 3; boxCol++) {
      const boxSet = new Set<number>()
      for (let r = boxRow * 3; r < boxRow * 3 + 3; r++) {
        for (let c = boxCol * 3; c < boxCol * 3 + 3; c++) {
          boxSet.add(board[r][c])
        }
      }
      if (boxSet.size !== 9 || ![...expected].every((n) => boxSet.has(n))) return false
    }
  }

  return true
}

describe('Generator', () => {
  describe('generateCompleteBoard', () => {
    it('should generate a valid complete board', () => {
      const board = generateCompleteBoard()
      expect(isValidCompleteBoard(board)).toBe(true)
    })

    it('should generate different boards on multiple calls', () => {
      const board1 = generateCompleteBoard()
      const board2 = generateCompleteBoard()
      // 两次生成的棋盘极不可能完全相同
      const isSame = board1.every((row, r) =>
        row.every((cell, c) => cell === board2[r][c]),
      )
      expect(isSame).toBe(false)
    })
  })

  describe('generatePuzzle', () => {
    const difficulties: Difficulty[] = ['easy', 'medium', 'hard']

    difficulties.forEach((difficulty) => {
      it(`should generate a valid ${difficulty} puzzle with unique solution`, () => {
        const { puzzle, solution } = generatePuzzle(difficulty)

        // 解答应该是有效的完整棋盘
        expect(isValidCompleteBoard(solution)).toBe(true)

        // 谜题应该有唯一解
        expect(countSolutions(puzzle, 2)).toBe(1)
      })

      it(`should have correct given count for ${difficulty}`, () => {
        const { puzzle } = generatePuzzle(difficulty)
        const config = DIFFICULTY_CONFIGS[difficulty]

        // 统计非空格子数
        let givenCount = 0
        for (let r = 0; r < BOARD_SIZE; r++) {
          for (let c = 0; c < BOARD_SIZE; c++) {
            if (puzzle[r][c] !== 0) givenCount++
          }
        }

        expect(givenCount).toBeGreaterThanOrEqual(config.minGiven)
        expect(givenCount).toBeLessThanOrEqual(config.maxGiven)
      })
    })

    it('should have puzzle cells matching solution cells', () => {
      const { puzzle, solution } = generatePuzzle('easy')

      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (puzzle[r][c] !== 0) {
            expect(puzzle[r][c]).toBe(solution[r][c])
          }
        }
      }
    })
  })
})
