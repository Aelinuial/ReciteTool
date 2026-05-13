import { useState, useEffect, useCallback } from 'react'
import type { Word } from './types'
import WordCard from './components/WordCard'
import DailyList from './components/DailyList'
import ImportDialog from './components/ImportDialog'
import WordPickerDialog from './components/WordPickerDialog'
import './App.css'

export default function App() {
  const [dailyWords, setDailyWords] = useState<Word[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [testMode, setTestMode] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [showWordPicker, setShowWordPicker] = useState(false)
  const [showDailyPanel, setShowDailyPanel] = useState(true)

  const today = new Date().toISOString().slice(0, 10)

  const loadDailyPlan = useCallback(async () => {
    const words = await window.api.getDailyPlan(today)
    setDailyWords(words)
    setCurrentIndex(prev => {
      if (words.length === 0) return 0
      if (prev >= words.length) return words.length - 1
      return prev
    })
  }, [today])

  useEffect(() => {
    loadDailyPlan()
  }, [loadDailyPlan])

  const currentWord = dailyWords[currentIndex] || null

  const toggleTestMode = () => setTestMode(t => !t)
  const toggleDailyPanel = () => setShowDailyPanel(p => !p)

  const handleImport = async () => {
    try {
      const filePath = await window.api.openFileDialog()
      if (filePath) {
        const result = await window.api.importWords(filePath)
        alert(`Imported ${result.count} words`)
      }
    } catch (e) {
      alert('Import failed: ' + String(e))
    }
  }

  const handleEbbinghaus = async () => {
    try {
      const words = await window.api.getEbbinghausRecommendations(today)
      if (words.length === 0) {
        alert('No words due for review today')
        return
      }
      const ids = words.map(w => w.id)
      await window.api.clearDailyPlan(today)
      await window.api.addToDailyPlan(today, ids)
      await loadDailyPlan()
    } catch (e) {
      alert('Failed to load recommendations: ' + String(e))
    }
  }

  const handleManualAdd = async (wordIds: number[]) => {
    try {
      await window.api.addToDailyPlan(today, wordIds)
      setShowWordPicker(false)
      await loadDailyPlan()
    } catch (e) {
      alert('Failed to add words: ' + String(e))
    }
  }

  // Global keyboard handler
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setCurrentIndex(i => i > 0 ? i - 1 : i)
        return
      }
      if (e.key === 'ArrowRight') {
        setCurrentIndex(i => i < dailyWords.length - 1 ? i + 1 : i)
        return
      }
      if (e.key === ' ') {
        e.preventDefault()
        setTestMode(t => !t)
        return
      }
      if (testMode && e.key === 'ArrowUp' && currentWord) {
        window.api.logReview(currentWord.id, 'pass').catch(() => {})
        return
      }
      if (testMode && e.key === 'ArrowDown' && currentWord) {
        window.api.logReview(currentWord.id, 'fail').catch(() => {})
        return
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [dailyWords.length, testMode])

  return (
    <div className="app">
      <div className={`sidebar ${showDailyPanel ? 'open' : 'closed'}`}>
        <DailyList
          words={dailyWords}
          currentIndex={currentIndex}
          onSelect={setCurrentIndex}
          onImport={() => setShowImport(true)}
          onEbbinghaus={handleEbbinghaus}
          onManualPick={() => setShowWordPicker(true)}
          onTogglePanel={toggleDailyPanel}
        />
      </div>
      <div className="main-area">
        <div className="toolbar">
          <button onClick={toggleDailyPanel} title="Toggle side panel">☰</button>
          <span className="progress">
            {dailyWords.length > 0
              ? `${currentIndex + 1} / ${dailyWords.length}`
              : 'No words'}
          </span>
          <button
            className={`mode-btn ${testMode ? 'active' : ''}`}
            onClick={toggleTestMode}
          >
            {testMode ? 'Testing' : 'Browse'}
          </button>
        </div>
        <WordCard
          word={currentWord}
          testMode={testMode}
          hasPrev={currentIndex > 0}
          hasNext={currentIndex < dailyWords.length - 1}
        />
      </div>
      {showImport && (
        <ImportDialog
          onImport={handleImport}
          onClose={() => setShowImport(false)}
        />
      )}
      {showWordPicker && (
        <WordPickerDialog
          onAdd={handleManualAdd}
          onClose={() => setShowWordPicker(false)}
        />
      )}
    </div>
  )
}
