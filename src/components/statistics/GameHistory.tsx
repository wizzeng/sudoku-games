/**
 * 游戏历史记录表格
 * Shows recent game records with date, difficulty, duration, result, mistakes
 */

import { useStatsStore } from '@/store/statsStore'
import { DIFFICULTY_CONFIGS } from '@/lib/sudoku/types'
import { formatTime } from '@/components/game/Timer'

export function GameHistory() {
  const records = useStatsStore((s) => s.records)

  // 按时间倒序排列
  const sorted = [...records].sort((a, b) => b.startTime - a.startTime)

  if (sorted.length === 0) {
    return null
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Game History</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-2 text-gray-500 font-medium">Date</th>
              <th className="text-left py-2 px-2 text-gray-500 font-medium">Difficulty</th>
              <th className="text-left py-2 px-2 text-gray-500 font-medium">Time</th>
              <th className="text-left py-2 px-2 text-gray-500 font-medium">Result</th>
              <th className="text-left py-2 px-2 text-gray-500 font-medium">Errors</th>
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, 50).map((record) => (
              <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-2 text-gray-600">
                  {new Date(record.startTime).toLocaleDateString()}
                </td>
                <td className="py-2 px-2">
                  <span
                    className={`
                      inline-block px-2 py-0.5 rounded text-xs font-medium
                      ${record.difficulty === 'easy' ? 'bg-green-100 text-green-700' : ''}
                      ${record.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' : ''}
                      ${record.difficulty === 'hard' ? 'bg-red-100 text-red-700' : ''}
                    `}
                  >
                    {DIFFICULTY_CONFIGS[record.difficulty].labelZh}
                  </span>
                </td>
                <td className="py-2 px-2 text-gray-600 font-mono">
                  {formatTime(record.duration)}
                </td>
                <td className="py-2 px-2">
                  {record.won ? (
                    <span className="text-green-600 font-medium">Won</span>
                  ) : (
                    <span className="text-gray-400">Gave up</span>
                  )}
                </td>
                <td className="py-2 px-2 text-gray-600">{record.mistakes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
