import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'
import fs from 'fs'
import path from 'path'
import { app } from 'electron'

let db: SqlJsDatabase
let dbPath: string
let inTransaction = false

function saveDb(): void {
  const data = db.export()
  fs.writeFileSync(dbPath, Buffer.from(data))
}

export async function initDatabase(): Promise<void> {
  const SQL = await initSqlJs()
  dbPath = path.join(app.getPath('userData'), 'recite-tool.db')

  if (fs.existsSync(dbPath)) {
    try {
      const buffer = fs.readFileSync(dbPath)
      db = new SQL.Database(buffer)
    } catch (e) {
      console.error('Failed to load existing database, creating a fresh one:', e)
      db = new SQL.Database()
    }
  } else {
    db = new SQL.Database()
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL,
      phonetic TEXT DEFAULT '',
      meaning TEXT NOT NULL,
      notes TEXT DEFAULT '',
      source TEXT DEFAULT 'import'
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS daily_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      word_id INTEGER NOT NULL,
      FOREIGN KEY (word_id) REFERENCES words(id),
      UNIQUE(date, word_id)
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS review_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word_id INTEGER NOT NULL,
      reviewed_at TEXT NOT NULL,
      stage INTEGER DEFAULT 0,
      result TEXT NOT NULL,
      FOREIGN KEY (word_id) REFERENCES words(id)
    )
  `)

  saveDb()
}

// Query helpers -- sql.js uses prepared statements

export function queryAll(sql: string, params: SqlJsDatabase.BindParams = []): Record<string, unknown>[] {
  const stmt = db.prepare(sql)
  try {
    if (params) {
      stmt.bind(params)
    }
    const rows: Record<string, unknown>[] = []
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as Record<string, unknown>)
    }
    return rows
  } finally {
    stmt.free()
  }
}

export function queryOne(sql: string, params: SqlJsDatabase.BindParams = []): Record<string, unknown> | null {
  const stmt = db.prepare(sql)
  try {
    if (params) {
      stmt.bind(params)
    }
    let row: Record<string, unknown> | null = null
    if (stmt.step()) {
      row = stmt.getAsObject() as Record<string, unknown>
    }
    return row
  } finally {
    stmt.free()
  }
}

export function execute(sql: string, params: SqlJsDatabase.BindParams = []): void {
  db.run(sql, params)
  if (!inTransaction) {
    saveDb()
  }
}

export function transaction(fn: () => void): void {
  db.run('BEGIN')
  inTransaction = true
  try {
    fn()
    db.run('COMMIT')
    saveDb()
  } catch (e) {
    db.run('ROLLBACK')
    throw e
  } finally {
    inTransaction = false
  }
}
