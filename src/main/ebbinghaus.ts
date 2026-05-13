import { queryAll } from './database'

const INTERVALS = [0, 1, 2, 4, 7, 15, 30, 90]

export function getEbbinghausRecommendations(date: string) {
  const latestLogs = queryAll(
    `SELECT rl.word_id, rl.stage, rl.reviewed_at
     FROM review_logs rl
     INNER JOIN (
       SELECT word_id, MAX(id) as max_id
       FROM review_logs
       GROUP BY word_id
     ) latest ON rl.id = latest.max_id`
  )

  const dueWordIds: number[] = []
  for (const log of latestLogs) {
    const stage = Number(log.stage) || 0
    const interval = INTERVALS[Math.min(stage, INTERVALS.length - 1)]
    const reviewDate = new Date(log.reviewed_at as string)
    const dueDate = new Date(reviewDate)
    dueDate.setDate(dueDate.getDate() + interval)
    const today = new Date(date)
    // Compare date-only (strip time) to avoid timezone issues
    dueDate.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)
    if (dueDate <= today) {
      dueWordIds.push(Number(log.word_id))
    }
  }

  if (dueWordIds.length === 0) return []

  const placeholders = dueWordIds.map(() => '?').join(',')
  return queryAll(
    `SELECT * FROM words WHERE id IN (${placeholders}) ORDER BY id`,
    dueWordIds
  )
}
