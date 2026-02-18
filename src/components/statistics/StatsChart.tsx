/**
 * 统计图表组件
 * Three charts:
 * 1. Games played by difficulty (Bar)
 * 2. Win rate by difficulty (Bar)
 * 3. Solving time trend (Line)
 */

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { useStatsStore, getStatsByDifficulty } from '@/store/statsStore'
import type { Difficulty } from '@/lib/sudoku/types'
import { DIFFICULTY_CONFIGS } from '@/lib/sudoku/types'

const COLORS: Record<Difficulty, string> = {
  easy: '#22c55e',
  medium: '#f59e0b',
  hard: '#ef4444',
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

export function StatsCharts() {
  const records = useStatsStore((s) => s.records)

  // Chart 1: 各难度游戏次数
  const gamesData = DIFFICULTIES.map((d) => ({
    name: DIFFICULTY_CONFIGS[d].labelZh,
    difficulty: d,
    count: getStatsByDifficulty(records, d).played,
  }))

  // Chart 2: 各难度胜率
  const winRateData = DIFFICULTIES.map((d) => ({
    name: DIFFICULTY_CONFIGS[d].labelZh,
    difficulty: d,
    rate: getStatsByDifficulty(records, d).winRate,
  }))

  // Chart 3: 最近 20 局的用时趋势
  const recentWins = records
    .filter((r) => r.won)
    .slice(-20)
    .map((r, i) => ({
      index: i + 1,
      time: Math.round(r.duration / 60 * 10) / 10,  // 分钟
      difficulty: DIFFICULTY_CONFIGS[r.difficulty].labelZh,
    }))

  if (records.length === 0) {
    return (
      <div className="text-center text-gray-400 py-12">
        <p className="text-lg">No data yet</p>
        <p className="text-sm mt-1">Start a game first!</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* 各难度游戏次数 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Games Played</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={gamesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {gamesData.map((entry) => (
                <Cell key={entry.difficulty} fill={COLORS[entry.difficulty]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 各难度胜率 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Win Rate (%)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={winRateData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(value) => `${value}%`} />
            <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
              {winRateData.map((entry) => (
                <Cell key={entry.difficulty} fill={COLORS[entry.difficulty]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 用时趋势 */}
      {recentWins.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Solving Time Trend (min)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={recentWins}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="index" tick={{ fontSize: 12 }} label={{ value: 'Game #', position: 'insideBottom', offset: -5, fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => `${value} min`}
                labelFormatter={(label) => `Game ${label}`}
              />
              <Line
                type="monotone"
                dataKey="time"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
