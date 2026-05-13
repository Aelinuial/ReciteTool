import { useState } from 'react'
import './ImportDialog.css'

interface Props {
  onImport: () => Promise<void>
  onClose: () => void
}

export default function ImportDialog({ onImport, onClose }: Props) {
  const [loading, setLoading] = useState(false)

  const handleImport = async () => {
    setLoading(true)
    try { await onImport() }
    finally { setLoading(false) }
  }

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={e => e.stopPropagation()}>
        <h3>Import Words</h3>
        <p>Select a CSV/TSV file with columns:</p>
        <code className="format-hint">#, word, phonetic, meaning, notes</code>
        <div className="dialog-actions">
          <button onClick={handleImport} disabled={loading}>
            {loading ? 'Importing...' : 'Choose File & Import'}
          </button>
          <button className="cancel" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
