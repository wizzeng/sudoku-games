/**
 * 游戏控制栏组件
 * Buttons: Undo, Redo, Notes toggle, Erase, New Game
 */

import { useGameStore } from '@/store/gameStore'

export function GameControls() {
  const undo = useGameStore((s) => s.undo)
  const redo = useGameStore((s) => s.redo)
  const toggleNoteMode = useGameStore((s) => s.toggleNoteMode)
  const isNoteMode = useGameStore((s) => s.isNoteMode)
  const status = useGameStore((s) => s.status)
  const mistakes = useGameStore((s) => s.mistakes)

  const disabled = status !== 'playing'

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3 mt-2">
      {/* 撤销 */}
      <ControlButton disabled={disabled} onClick={undo} label="Undo">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a5 5 0 015 5v2M3 10l4-4M3 10l4 4" />
        </svg>
      </ControlButton>

      {/* 重做 */}
      <ControlButton disabled={disabled} onClick={redo} label="Redo">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 10H11a5 5 0 00-5 5v2M21 10l-4-4M21 10l-4 4" />
        </svg>
      </ControlButton>

      {/* 笔记模式切换 */}
      <ControlButton
        disabled={disabled}
        onClick={toggleNoteMode}
        active={isNoteMode}
        label={isNoteMode ? 'Notes On' : 'Notes Off'}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </ControlButton>

      {/* 错误计数 */}
      <div className="flex items-center gap-1 px-2 py-1 text-sm text-gray-500">
        <span className={mistakes > 0 ? 'text-red-500 font-medium' : ''}>
          {mistakes > 0 ? `${mistakes} ` : '0 '}
        </span>
        <span>errors</span>
      </div>
    </div>
  )
}

function ControlButton({
  children,
  onClick,
  disabled,
  active,
  label,
}: {
  children: React.ReactNode
  onClick: () => void
  disabled: boolean
  active?: boolean
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`
        p-2 rounded-lg transition-colors cursor-pointer
        ${active
          ? 'bg-blue-100 text-blue-600 border border-blue-300'
          : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
        }
        disabled:opacity-40 disabled:cursor-not-allowed
      `}
    >
      {children}
    </button>
  )
}
