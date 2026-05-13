export interface Word {
  id: number
  word: string
  phonetic: string
  meaning: string
  notes: string
  source: string
}

export interface ReviewLog {
  id: number
  word_id: number
  reviewed_at: string
  stage: number
  result: 'pass' | 'fail'
}

export interface Api {
  ping(): string
  importWords(filePath?: string): Promise<{ count: number }>
  getWord(id: number): Promise<Word | null>
  getAllWords(): Promise<Word[]>
  searchWords(query: string): Promise<Word[]>
  getDailyPlan(date: string): Promise<Word[]>
  addToDailyPlan(date: string, wordIds: number[]): Promise<void>
  removeFromDailyPlan(date: string, wordId: number): Promise<void>
  clearDailyPlan(date: string): Promise<void>
  logReview(wordId: number, result: 'pass' | 'fail'): Promise<void>
  getEbbinghausRecommendations(date: string): Promise<Word[]>
  openFileDialog(): Promise<string | null>
}
