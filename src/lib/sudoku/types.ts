/**
 * 数独游戏核心类型定义
 * Core type definitions for the Sudoku game
 */

/** 单元格值：0 表示空，1-9 表示已填数字 */
export type CellValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

/** 9x9 数独棋盘 */
export type Board = CellValue[][]

/** 9x9 笔记/候选数字网格，每个格子存储候选数字集合 */
export type Notes = Set<number>[][]

/** 难度等级 */
export type Difficulty = 'easy' | 'medium' | 'hard'

/** 游戏状态 */
export type GameStatus = 'idle' | 'playing' | 'won'

/** 棋盘位置坐标 */
export interface Position {
  row: number
  col: number
}

/** 单局游戏记录，用于统计 */
export interface GameRecord {
  id: string
  difficulty: Difficulty
  startTime: number   // 开始时间戳
  endTime: number     // 结束时间戳
  duration: number    // 用时（秒）
  won: boolean        // 是否完成
  mistakes: number    // 错误次数
}

/** 难度配置：控制给定数字的数量范围 */
export interface DifficultyConfig {
  label: string
  labelZh: string
  minGiven: number
  maxGiven: number
}

/** 各难度预设配置 */
export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: { label: 'Easy', labelZh: '简单', minGiven: 36, maxGiven: 40 },
  medium: { label: 'Medium', labelZh: '中等', minGiven: 28, maxGiven: 34 },
  hard: { label: 'Hard', labelZh: '困难', minGiven: 22, maxGiven: 27 },
}

/** 棋盘大小常量 */
export const BOARD_SIZE = 9
export const BOX_SIZE = 3

/** 创建空棋盘 */
export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => 0 as CellValue),
  )
}

/** 创建空笔记网格 */
export function createEmptyNotes(): Notes {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => new Set<number>()),
  )
}

/** 深拷贝棋盘 */
export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row])
}
