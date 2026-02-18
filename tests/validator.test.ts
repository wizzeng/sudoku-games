import { describe, it, expect } from 'vitest'
import { isValidMove, getConflicts, isBoardComplete, isBoardCorrect } from '../src/lib/sudoku/validator'
import type { Board, CellValue } from '../src/lib/sudoku/types'

const COMPLETE_BOARD: Board = [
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

const PARTIAL_BOARD: Board = [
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

describe('Validator', () => {
  describe('isValidMove', () => {
    it('should accept valid placement', () => {
      expect(isValidMove(PARTIAL_BOARD, 0, 2, 4 as CellValue)).toBe(true)
    })

    it('should reject row conflict', () => {
      // Row 0 has 5 at col 0
      expect(isValidMove(PARTIAL_BOARD, 0, 2, 5 as CellValue)).toBe(false)
    })

    it('should reject column conflict', () => {
      // Column 0 has 8 at row 3
      expect(isValidMove(PARTIAL_BOARD, 2, 0, 8 as CellValue)).toBe(false)
    })

    it('should reject box conflict', () => {
      // Top-left box has 9 at (2,1)
      expect(isValidMove(PARTIAL_BOARD, 0, 2, 9 as CellValue)).toBe(false)
    })

    it('should always accept 0 (empty)', () => {
      expect(isValidMove(PARTIAL_BOARD, 0, 0, 0 as CellValue)).toBe(true)
    })
  })

  describe('getConflicts', () => {
    it('should return empty array for valid placement', () => {
      const conflicts = getConflicts(PARTIAL_BOARD, 0, 2, 4 as CellValue)
      expect(conflicts).toHaveLength(0)
    })

    it('should return conflicting positions for row conflict', () => {
      // Row 0 has 5 at col 0
      const conflicts = getConflicts(PARTIAL_BOARD, 0, 2, 5 as CellValue)
      expect(conflicts).toContainEqual({ row: 0, col: 0 })
    })

    it('should return conflicting positions for column conflict', () => {
      // Column 1 has 9 at row 2
      const conflicts = getConflicts(PARTIAL_BOARD, 1, 1, 9 as CellValue)
      expect(conflicts).toContainEqual({ row: 2, col: 1 })
    })

    it('should return empty array for 0 value', () => {
      expect(getConflicts(PARTIAL_BOARD, 0, 0, 0 as CellValue)).toHaveLength(0)
    })
  })

  describe('isBoardComplete', () => {
    it('should return true for a fully filled board', () => {
      expect(isBoardComplete(COMPLETE_BOARD)).toBe(true)
    })

    it('should return false for a board with empty cells', () => {
      expect(isBoardComplete(PARTIAL_BOARD)).toBe(false)
    })
  })

  describe('isBoardCorrect', () => {
    it('should return true when board matches solution', () => {
      expect(isBoardCorrect(COMPLETE_BOARD, COMPLETE_BOARD)).toBe(true)
    })

    it('should return false when board differs from solution', () => {
      const wrong = COMPLETE_BOARD.map((row) => [...row]) as Board
      wrong[0][0] = 1 as CellValue // Should be 5
      expect(isBoardCorrect(wrong, COMPLETE_BOARD)).toBe(false)
    })
  })
})
