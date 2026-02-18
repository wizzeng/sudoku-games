/**
 * 统计数据存储 (Zustand + localStorage 持久化)
 * Statistics store — tracks game history and computes stats
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Difficulty, GameRecord } from '@/lib/sudoku/types'

export interface StatsState {
  records: GameRecord[]
  addRecord: (record: Omit<GameRecord, 'id'>) => void
  clearRecords: () => void
}

/** 按难度计算统计信息 */
export function getStatsByDifficulty(records: GameRecord[], difficulty?: Difficulty) {
  const filtered = difficulty ? records.filter((r) => r.difficulty === difficulty) : records
  const won = filtered.filter((r) => r.won)

  return {
    played: filtered.length,
    won: won.length,
    winRate: filtered.length > 0 ? Math.round((won.length / filtered.length) * 100) : 0,
    avgTime: won.length > 0 ? Math.round(won.reduce((sum, r) => sum + r.duration, 0) / won.length) : 0,
    bestTime: won.length > 0 ? Math.min(...won.map((r) => r.duration)) : 0,
  }
}

export const useStatsStore = create<StatsState>()(
  persist(
    (set) => ({
      records: [],

      addRecord: (record) =>
        set((state) => ({
          records: [
            ...state.records,
            { ...record, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` },
          ],
        })),

      clearRecords: () => set({ records: [] }),
    }),
    {
      name: 'sudoku-stats', // localStorage key
    },
  ),
)
