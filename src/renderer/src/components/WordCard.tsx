import { useEffect, useRef } from 'react'
import type { Word } from '../types'
import './WordCard.css'

interface Props {
  word: Word | null
  testMode: boolean
  hasPrev: boolean
  hasNext: boolean
}

export default function WordCard({ word, testMode, hasPrev, hasNext }: Props) {
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    cardRef.current?.focus()
  }, [word])

  if (!word) {
    return (
      <div className="word-card empty" ref={cardRef} tabIndex={0}>
        <div className="placeholder">
          <p>No words selected for today.</p>
          <p>Use the side panel to import or load words.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="word-card" ref={cardRef} tabIndex={0}>
      <div className="word-main">
        <span className="word-text">{word.word}</span>
        {word.phonetic && (
          <span className="word-phonetic">{word.phonetic}</span>
        )}
      </div>

      <div className={`word-meaning ${testMode ? 'hidden' : ''}`}>
        {testMode ? '????' : word.meaning}
      </div>

      {word.notes && (
        <div className={`word-notes ${testMode ? 'hidden' : ''}`}>
          {testMode ? '????' : word.notes}
        </div>
      )}

      <div className="nav-hints">
        <span className={`hint ${hasPrev ? 'active' : ''}`}>◀ prev</span>
        <span className="hint">Space = toggle mode</span>
        <span className={`hint ${hasNext ? 'active' : ''}`}>next ▶</span>
      </div>

      {testMode && (
        <div className="test-hints">
          <span className="hint active">▲ Pass</span>
          <span className="hint active">▼ Fail</span>
        </div>
      )}
    </div>
  )
}
