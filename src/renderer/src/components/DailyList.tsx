import type { Word } from '../types'
import './DailyList.css'

interface Props {
  words: Word[]
  currentIndex: number
  onSelect: (index: number) => void
  onImport: () => void
  onEbbinghaus: () => void
  onManualPick: () => void
  onTogglePanel: () => void
}

export default function DailyList({ words, currentIndex, onSelect, onImport, onEbbinghaus, onManualPick, onTogglePanel }: Props) {
  return (
    <div className="daily-list">
      <div className="daily-header">
        <h3>Today's List</h3>
        <button className="close-btn" onClick={onTogglePanel}>✕</button>
      </div>
      <div className="daily-actions">
        <button onClick={onImport}>Import CSV</button>
        <button onClick={onManualPick}>Manual Pick</button>
        <button onClick={onEbbinghaus}>Ebbinghaus</button>
      </div>
      <div className="daily-items">
        {words.length === 0 ? (
          <p className="empty-hint">No words yet.<br/>Import or use Ebbinghaus.</p>
        ) : (
          words.map((w, i) => (
            <div
              key={w.id}
              className={`daily-item ${i === currentIndex ? 'active' : ''}`}
              onClick={() => onSelect(i)}
            >
              <span className="item-index">{i + 1}</span>
              <span className="item-word">{w.word}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
