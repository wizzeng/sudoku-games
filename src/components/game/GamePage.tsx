/**
 * 游戏页面 — 整合所有游戏组件
 * Game page combining board, controls, timer, difficulty selector, and completion modal
 */

import { useState, useEffect } from 'react'
import { SudokuBoard } from '@/components/game/SudokuBoard'
import { NumberPad } from '@/components/game/NumberPad'
import { Timer } from '@/components/game/Timer'
import { DifficultySelector } from '@/components/game/DifficultySelector'
import { GameControls } from '@/components/game/GameControls'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useGameStore } from '@/store/gameStore'
import { useStatsStore } from '@/store/statsStore'
import { DIFFICULTY_CONFIGS } from '@/lib/sudoku/types'
import { formatTime } from '@/components/game/Timer'

export function GamePage() {
  const status = useGameStore((s) => s.status)
  const difficulty = useGameStore((s) => s.difficulty)
  const elapsedTime = useGameStore((s) => s.elapsedTime)
  const mistakes = useGameStore((s) => s.mistakes)
  const newGame = useGameStore((s) => s.newGame)
  const addRecord = useStatsStore((s) => s.addRecord)

  const [showWinModal, setShowWinModal] = useState(false)
  const [gameStartTime, setGameStartTime] = useState(0)

  // 监听游戏开始
  useEffect(() => {
    if (status === 'playing' && gameStartTime === 0) {
      setGameStartTime(Date.now())
    }
  }, [status, gameStartTime])

  // 监听游戏完成
  useEffect(() => {
    if (status === 'won') {
      setShowWinModal(true)
      const now = Date.now()
      addRecord({
        difficulty,
        startTime: gameStartTime,
        endTime: now,
        duration: elapsedTime,
        won: true,
        mistakes,
      })
    }
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleNewGame = (d: typeof difficulty) => {
    // 如果正在游戏中，记录为放弃
    if (status === 'playing') {
      addRecord({
        difficulty,
        startTime: gameStartTime,
        endTime: Date.now(),
        duration: elapsedTime,
        won: false,
        mistakes,
      })
    }
    setGameStartTime(Date.now())
    setShowWinModal(false)
    newGame(d)
  }

  return (
    <div className="flex flex-col items-center py-4 px-2 sm:px-4">
      {/* Header: 难度选择 + 计时器 */}
      <div className="flex items-center justify-between w-full max-w-[min(90vw,400px)] md:max-w-[450px] mb-3">
        <DifficultySelector />
        <Timer />
      </div>

      {/* 棋盘 */}
      {status === 'idle' ? (
        <div className="flex flex-col items-center justify-center w-full max-w-[min(90vw,400px)] md:max-w-[450px] aspect-square bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-500 text-lg mb-4">Select a difficulty to start</p>
          <div className="flex gap-2">
            {(['easy', 'medium', 'hard'] as const).map((d) => (
              <Button key={d} onClick={() => handleNewGame(d)}>
                {DIFFICULTY_CONFIGS[d].labelZh}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <SudokuBoard />
      )}

      {/* 控制栏 */}
      <GameControls />

      {/* 数字键盘 */}
      <NumberPad />

      {/* 完成弹窗 */}
      <Modal isOpen={showWinModal} onClose={() => setShowWinModal(false)} title="Congratulations!">
        <div className="space-y-3">
          <p className="text-gray-600">
            You completed the <span className="font-semibold">{DIFFICULTY_CONFIGS[difficulty].labelZh}</span> puzzle!
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-gray-900">{formatTime(elapsedTime)}</div>
              <div className="text-xs text-gray-500">Time</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-gray-900">{mistakes}</div>
              <div className="text-xs text-gray-500">Errors</div>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowWinModal(false)} className="flex-1">
              Close
            </Button>
            <Button onClick={() => handleNewGame(difficulty)} className="flex-1">
              New Game
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
