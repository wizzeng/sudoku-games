/**
 * 游戏状态管理 (Zustand)
 * Game state store — manages board, moves, undo/redo, notes, timer
 */

import { create } from 'zustand'
import type { Board, CellValue, Difficulty, GameStatus, Notes, Position } from '@/lib/sudoku/types'
import { BOARD_SIZE, cloneBoard, createEmptyBoard, createEmptyNotes } from '@/lib/sudoku/types'
import { generatePuzzle } from '@/lib/sudoku/generator'
import { isBoardComplete, isBoardCorrect } from '@/lib/sudoku/validator'

/** 历史记录条目：用于 undo/redo */
interface HistoryEntry {
  board: Board
  notes: Notes
}

export interface GameState {
  // 棋盘数据
  puzzle: Board           // 原始谜题（游戏中不变）
  solution: Board         // 正确解答
  board: Board            // 玩家当前棋盘
  notes: Notes            // 笔记/候选数字
  given: boolean[][]      // 标记哪些格子是预置的

  // UI 状态
  selectedCell: Position | null
  isNoteMode: boolean
  difficulty: Difficulty
  status: GameStatus
  mistakes: number

  // 历史记录（undo/redo）
  history: HistoryEntry[]
  historyIndex: number

  // 计时器
  elapsedTime: number

  // 操作方法
  newGame: (difficulty: Difficulty) => void
  selectCell: (pos: Position | null) => void
  setCellValue: (value: number) => void
  toggleNoteMode: () => void
  undo: () => void
  redo: () => void
  tick: () => void
  clearCell: () => void
}

/** 深拷贝笔记网格 */
function cloneNotes(notes: Notes): Notes {
  return notes.map((row) => row.map((set) => new Set(set)))
}

/** 将当前状态推入历史记录 */
function pushHistory(state: GameState): Pick<GameState, 'history' | 'historyIndex'> {
  // 截断 redo 部分
  const newHistory = state.history.slice(0, state.historyIndex + 1)
  newHistory.push({
    board: cloneBoard(state.board),
    notes: cloneNotes(state.notes),
  })
  return {
    history: newHistory,
    historyIndex: newHistory.length - 1,
  }
}

export const useGameStore = create<GameState>((set, get) => ({
  // 初始状态
  puzzle: createEmptyBoard(),
  solution: createEmptyBoard(),
  board: createEmptyBoard(),
  notes: createEmptyNotes(),
  given: Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(false)),
  selectedCell: null,
  isNoteMode: false,
  difficulty: 'easy',
  status: 'idle',
  mistakes: 0,
  history: [],
  historyIndex: -1,
  elapsedTime: 0,

  /** 开始新游戏 */
  newGame: (difficulty) => {
    const { puzzle, solution } = generatePuzzle(difficulty)
    const board = cloneBoard(puzzle)
    const given = puzzle.map((row) => row.map((cell) => cell !== 0))
    const notes = createEmptyNotes()

    set({
      puzzle,
      solution,
      board,
      notes,
      given,
      selectedCell: null,
      isNoteMode: false,
      difficulty,
      status: 'playing',
      mistakes: 0,
      history: [{ board: cloneBoard(board), notes: cloneNotes(notes) }],
      historyIndex: 0,
      elapsedTime: 0,
    })
  },

  /** 选择格子 */
  selectCell: (pos) => set({ selectedCell: pos }),

  /** 填入数字 */
  setCellValue: (value) => {
    const state = get()
    if (state.status !== 'playing' || !state.selectedCell) return

    const { row, col } = state.selectedCell
    if (state.given[row][col]) return // 预置格子不可修改

    // 笔记模式
    if (state.isNoteMode) {
      const newNotes = cloneNotes(state.notes)
      if (value === 0) {
        newNotes[row][col].clear()
      } else if (newNotes[row][col].has(value)) {
        newNotes[row][col].delete(value)
      } else {
        newNotes[row][col].add(value)
      }
      const historyData = pushHistory({ ...state, notes: state.notes })
      set({ notes: newNotes, ...historyData })
      return
    }

    // 正常模式：填入数字
    const newBoard = cloneBoard(state.board)
    newBoard[row][col] = value as CellValue

    // 清除该格子的笔记
    const newNotes = cloneNotes(state.notes)
    newNotes[row][col].clear()

    // 检查是否填错
    let newMistakes = state.mistakes
    if (value !== 0 && value !== state.solution[row][col]) {
      newMistakes++
    }

    // 保存历史并更新状态
    const historyData = pushHistory(state)

    // 检查是否完成
    let newStatus: GameStatus = state.status
    if (isBoardComplete(newBoard) && isBoardCorrect(newBoard, state.solution)) {
      newStatus = 'won'
    }

    set({
      board: newBoard,
      notes: newNotes,
      mistakes: newMistakes,
      status: newStatus,
      ...historyData,
    })
  },

  /** 切换笔记模式 */
  toggleNoteMode: () => set((s) => ({ isNoteMode: !s.isNoteMode })),

  /** 撤销 */
  undo: () => {
    const state = get()
    if (state.historyIndex <= 0) return

    const prevIndex = state.historyIndex - 1
    const entry = state.history[prevIndex]
    set({
      board: cloneBoard(entry.board),
      notes: cloneNotes(entry.notes),
      historyIndex: prevIndex,
    })
  },

  /** 重做 */
  redo: () => {
    const state = get()
    if (state.historyIndex >= state.history.length - 1) return

    const nextIndex = state.historyIndex + 1
    const entry = state.history[nextIndex]
    set({
      board: cloneBoard(entry.board),
      notes: cloneNotes(entry.notes),
      historyIndex: nextIndex,
    })
  },

  /** 计时器 tick（每秒调用一次） */
  tick: () => {
    const state = get()
    if (state.status === 'playing') {
      set({ elapsedTime: state.elapsedTime + 1 })
    }
  },

  /** 清除当前选中格子 */
  clearCell: () => {
    const state = get()
    if (state.status !== 'playing' || !state.selectedCell) return

    const { row, col } = state.selectedCell
    if (state.given[row][col]) return

    const newBoard = cloneBoard(state.board)
    newBoard[row][col] = 0

    const newNotes = cloneNotes(state.notes)
    newNotes[row][col].clear()

    const historyData = pushHistory(state)
    set({ board: newBoard, notes: newNotes, ...historyData })
  },
}))
