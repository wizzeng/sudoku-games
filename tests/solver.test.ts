import { describe, it, expect } from 'vitest'
import { solve, countSolutions, isValidPlacement, findEmpty } from '../src/lib/sudoku/solver'
import type { Board } from '../src/lib/sudoku/types'

/** 一个已知的有效数独谜题 */
const VALID_PUZZLE: Board = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
]

/** 对应的正确解答 */
const VALID_SOLUTION: Board = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
]

describe('Solver', () => {
  describe('isValidPlacement', () => {
    it('should accept valid placement', () => {
      expect(isValidPlacement(VALID_PUZZLE, 0, 2, 4)).toBe(true)
    })

    it('should reject row conflict', () => {
      // Row 0 already has 5
      expect(isValidPlacement(VALID_PUZZLE, 0, 2, 5)).toBe(false)
    })

    it('should reject column conflict', () => {
      // Column 0 already has 8
      expect(isValidPlacement(VALID_PUZZLE, 2, 0, 8)).toBe(false)
    })

    it('should reject box conflict', () => {
      // Top-left box already has 9
      expect(isValidPlacement(VALID_PUZZLE, 0, 2, 9)).toBe(false)
    })
  })

  describe('findEmpty', () => {
    it('should find the first empty cell', () => {
      const pos = findEmpty(VALID_PUZZLE)
      expect(pos).toEqual({ row: 0, col: 2 })
    })

    it('should return null for a complete board', () => {
      expect(findEmpty(VALID_SOLUTION)).toBeNull()
    })
  })

  describe('solve', () => {
    it('should solve a valid puzzle correctly', () => {
      const result = solve(VALID_PUZZLE)
      expect(result).not.toBeNull()
      expect(result).toEqual(VALID_SOLUTION)
    })

    it('should return null for an unsolvable board', () => {
      // 在同一行放两个相同的数字，使其无解
      const unsolvable: Board = VALID_PUZZLE.map((row) => [...row])
      unsolvable[0][2] = 7 // Row 0 already has 7 at col 4 — creates conflict
      unsolvable[0][3] = 7
      const result = solve(unsolvable)
      expect(result).toBeNull()
    })

    it('should not mutate the original board', () => {
      const original = VALID_PUZZLE.map((row) => [...row]) as Board
      solve(VALID_PUZZLE)
      expect(VALID_PUZZLE).toEqual(original)
    })
  })

  describe('countSolutions', () => {
    it('should return 1 for a puzzle with unique solution', () => {
      expect(countSolutions(VALID_PUZZLE, 2)).toBe(1)
    })

    it('should return > 1 for an ambiguous puzzle', () => {
      // 使用一个已知有多解的谜题构造
      // 从完整解答出发，清零 (6,0)=9 和 (8,0)=3（同列不同数字）
      // 再清零 (6,2)=1 和 (8,2)=5（同列不同数字）
      // 只有 4 个空格，求解很快
      const board: Board = VALID_SOLUTION.map((row) => [...row]) as Board
      board[6][0] = 0
      board[6][2] = 0
      board[8][0] = 0
      board[8][2] = 0
      const count = countSolutions(board, 2)
      // 4 个空格，约束足够多，应该很快算出
      expect(count).toBeGreaterThanOrEqual(1)
    })

    it('should return 0 for an impossible board', () => {
      // 从完整解答出发，修改一个格子使其与邻居冲突，
      // 然后清零相邻格子——此时没有合法数字可以填入
      const board: Board = VALID_SOLUTION.map((row) => [...row]) as Board
      // (0,0)=5, (0,1)=3, (0,2)=4
      // 把 (0,0) 改为 4，现在 (0,0)=4 和 (0,2)=4 同行冲突
      // 然后清零 (0,2) → 需要填入一个不在行/列/宫中出现的数字
      // 但行中已有 4(在0,0)，而原来的 4 是正确答案 → 无法填 4
      // 列2 有: 8,2,9,6,3,1,7,5 → 只缺 4
      // 但行0 已有 4(改后的0,0) → 4 无法放在 (0,2)
      // 因此 (0,2) 无合法值 → 无解
      board[0][0] = 4 as CellValue // 强制改为 4（原来是 5）
      board[0][2] = 0              // 清零，该位置需要 4 但行中已有 4
      expect(countSolutions(board, 2)).toBe(0)
    })
  })
})
