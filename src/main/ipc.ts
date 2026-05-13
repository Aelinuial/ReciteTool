import { ipcMain, dialog } from 'electron'
import { queryAll, queryOne, execute, transaction } from './database'
import { getEbbinghausRecommendations } from './ebbinghaus'
import fs from 'fs'

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (const ch of line) {
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current)
  return result
}

export function registerIpcHandlers(): void {
  // --- Words ---

  ipcMain.handle('words:import', async (_event, filePath?: string) => {
    const fp = filePath || await openCsvDialog()
    if (!fp) return { count: 0 }

    const content = fs.readFileSync(fp, 'utf-8')
    const lines = content.trim().split('\n')
    let count = 0

    transaction(() => {
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i])
        if (cols.length < 4) continue
        // Format: #, word, phonetic, meaning, notes
        const word = cols[1]?.trim()
        const phonetic = cols[2]?.trim() || ''
        const meaning = cols[3]?.trim()
        const notes = cols[4]?.trim() || ''
        if (!word || !meaning) continue
        execute(
          'INSERT OR IGNORE INTO words (word, phonetic, meaning, notes) VALUES (?, ?, ?, ?)',
          [word, phonetic, meaning, notes]
        )
        count++
      }
    })

    return { count }
  })

  ipcMain.handle('words:get', (_event, id: number) => {
    return queryOne('SELECT * FROM words WHERE id = ?', [id])
  })

  ipcMain.handle('words:getAll', () => {
    return queryAll('SELECT * FROM words ORDER BY id')
  })

  ipcMain.handle('words:search', (_event, query: string) => {
    return queryAll(
      'SELECT * FROM words WHERE word LIKE ? OR meaning LIKE ? ORDER BY id',
      [`%${query}%`, `%${query}%`]
    )
  })

  // --- Daily Plans ---

  ipcMain.handle('daily:get', (_event, date: string) => {
    return queryAll(
      `SELECT w.* FROM words w
       INNER JOIN daily_plans dp ON dp.word_id = w.id
       WHERE dp.date = ?
       ORDER BY dp.id`,
      [date]
    )
  })

  ipcMain.handle('daily:add', (_event, date: string, wordIds: number[]) => {
    transaction(() => {
      for (const wid of wordIds) {
        execute(
          'INSERT OR IGNORE INTO daily_plans (date, word_id) VALUES (?, ?)',
          [date, wid]
        )
      }
    })
  })

  ipcMain.handle('daily:remove', (_event, date: string, wordId: number) => {
    execute('DELETE FROM daily_plans WHERE date = ? AND word_id = ?', [date, wordId])
  })

  ipcMain.handle('daily:clear', (_event, date: string) => {
    execute('DELETE FROM daily_plans WHERE date = ?', [date])
  })

  // --- Review ---

  ipcMain.handle('review:log', (_event, wordId: number, result: string) => {
    const last = queryOne(
      'SELECT stage FROM review_logs WHERE word_id = ? ORDER BY reviewed_at DESC LIMIT 1',
      [wordId]
    ) as { stage: number } | null

    const newStage = result === 'pass' ? (last ? last.stage + 1 : 1) : 0

    execute(
      `INSERT INTO review_logs (word_id, reviewed_at, stage, result)
       VALUES (?, datetime('now', 'localtime'), ?, ?)`,
      [wordId, newStage, result]
    )
  })

  // --- Ebbinghaus ---

  ipcMain.handle('ebbinghaus:recommend', (_event, date: string) => {
    return getEbbinghausRecommendations(date)
  })

  // --- File Dialog ---

  ipcMain.handle('dialog:openCsv', async () => {
    const result = await dialog.showOpenDialog({
      filters: [
        { name: 'CSV/TSV Files', extensions: ['csv', 'tsv', 'txt'] },
        { name: 'All Files', extensions: ['*'] }
      ],
      properties: ['openFile']
    })
    return result.canceled ? null : result.filePaths[0]
  })
}

async function openCsvDialog(): Promise<string | null> {
  const result = await dialog.showOpenDialog({
    filters: [
      { name: 'CSV/TSV Files', extensions: ['csv', 'tsv', 'txt'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  })
  return result.canceled ? null : result.filePaths[0]
}
