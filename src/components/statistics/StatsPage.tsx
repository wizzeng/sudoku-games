/**
 * 统计页面容器
 * Combines summary cards, charts, and history table
 */

import { useStatsStore, getStatsByDifficulty } from '@/store/statsStore'
import { DIFFICULTY_CONFIGS } from '@/lib/sudoku/types'
import type { Difficulty } from '@/lib/sudoku/types'
import { StatsCharts } from './StatsChart'
import { GameHistory } from './GameHistory'
import { Button } from '@/components/ui/Button'
import { formatTime } from '@/components/game/Timer'

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

export function StatsPage() {
  const records = useStatsStore((s) => s.records)
  const clearRecords = useStatsStore((s) => s.clearRecords)
  const totalStats = getStatsByDifficulty(records)

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      {/* 总览卡片 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Games" value={totalStats.played.toString()} />
        <StatCard label="Won" value={totalStats.won.toString()} />
        <StatCard label="Win Rate" value={`${totalStats.winRate}%`} />
        <StatCard label="Avg Time" value={totalStats.avgTime > 0 ? formatTime(totalStats.avgTime) : '-'} />
      </div>

      {/* 各难度统计 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {DIFFICULTIES.map((d) => {
          const stats = getStatsByDifficulty(records, d)
          const config = DIFFICULTY_CONFIGS[d]
          const colorClass =
            d === 'easy' ? 'border-green-200 bg-green-50' :
            d === 'medium' ? 'border-amber-200 bg-amber-50' :
            'border-red-200 bg-red-50'

          return (
            <div key={d} className={`rounded-lg border p-3 ${colorClass}`}>
              <div className="font-medium text-gray-800 mb-1">{config.labelZh}</div>
              <div className="text-xs text-gray-500 space-y-0.5">
                <div>Played: {stats.played} | Won: {stats.won}</div>
                <div>Best: {stats.bestTime > 0 ? formatTime(stats.bestTime) : '-'}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 图表 */}
      <StatsCharts />

      {/* 历史记录 */}
      <GameHistory />

      {/* 清除数据 */}
      {records.length > 0 && (
        <div className="pt-4 border-t border-gray-200">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (window.confirm('Are you sure to clear all records?')) {
                clearRecords()
              }
            }}
            className="text-red-500 hover:bg-red-50"
          >
            Clear All Records
          </Button>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  )
}
