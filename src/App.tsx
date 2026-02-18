/**
 * App 根组件
 * Tab-based navigation: Game | Statistics
 */

import { useState } from 'react'
import { GamePage } from '@/components/game/GamePage'
import { StatsPage } from '@/components/statistics/StatsPage'

type Tab = 'game' | 'stats'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('game')

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header + Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 flex items-center justify-between h-12">
          <h1 className="text-lg font-bold text-gray-900">Sudoku</h1>
          <nav className="flex gap-1">
            <TabButton
              active={activeTab === 'game'}
              onClick={() => setActiveTab('game')}
            >
              Game
            </TabButton>
            <TabButton
              active={activeTab === 'stats'}
              onClick={() => setActiveTab('stats')}
            >
              Stats
            </TabButton>
          </nav>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1">
        {activeTab === 'game' ? <GamePage /> : <StatsPage />}
      </main>
    </div>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer
        ${active
          ? 'bg-blue-50 text-blue-700'
          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
        }
      `}
    >
      {children}
    </button>
  )
}

export default App
