import { useState, useEffect, useMemo } from 'react'
import type { Word } from '../types'
import './WordPickerDialog.css'

interface Props {
  onAdd: (wordIds: number[]) => Promise<void>
  onClose: () => void
}

export default function WordPickerDialog({ onAdd, onClose }: Props) {
  const [allWords, setAllWords] = useState<Word[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    window.api.getAllWords()
      .then(setAllWords)
      .catch(e => console.error('Failed to load words:', e))
  }, [])

  const filtered = useMemo(() => {
    if (!search) return allWords
    const lower = search.toLowerCase()
    return allWords.filter(w =>
      w.word.toLowerCase().includes(lower) ||
      w.meaning.includes(search)
    )
  }, [allWords, search])

  const toggle = (id: number) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const handleAdd = async () => {
    if (selected.size === 0) return
    setLoading(true)
    try { await onAdd(Array.from(selected)) }
    finally { setLoading(false) }
  }

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog picker-dialog" onClick={e => e.stopPropagation()}>
        <h3>Select Words for Today</h3>
        <input
          className="search-input"
          type="text"
          placeholder="Search words..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          autoFocus
        />
        <div className="picker-list">
          {filtered.map(w => (
            <label key={w.id} className="picker-item">
              <input
                type="checkbox"
                checked={selected.has(w.id)}
                onChange={() => toggle(w.id)}
              />
              <span className="pw-word">{w.word}</span>
              <span className="pw-meaning">{w.meaning}</span>
            </label>
          ))}
          {filtered.length === 0 && (
            <p className="empty-hint">No words found.</p>
          )}
        </div>
        <div className="picker-footer">
          <span>{selected.size} selected</span>
          <div className="dialog-actions">
            <button onClick={handleAdd} disabled={loading || selected.size === 0}>
              {loading ? 'Adding...' : 'Add to Today'}
            </button>
            <button className="cancel" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  )
}
