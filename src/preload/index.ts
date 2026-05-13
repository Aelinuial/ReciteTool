import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  ping: () => 'pong',

  importWords: (filePath?: string) =>
    ipcRenderer.invoke('words:import', filePath),

  getWord: (id: number) => ipcRenderer.invoke('words:get', id),

  getAllWords: () => ipcRenderer.invoke('words:getAll'),

  searchWords: (query: string) => ipcRenderer.invoke('words:search', query),

  getDailyPlan: (date: string) => ipcRenderer.invoke('daily:get', date),

  addToDailyPlan: (date: string, wordIds: number[]) =>
    ipcRenderer.invoke('daily:add', date, wordIds),

  removeFromDailyPlan: (date: string, wordId: number) =>
    ipcRenderer.invoke('daily:remove', date, wordId),

  clearDailyPlan: (date: string) =>
    ipcRenderer.invoke('daily:clear', date),

  logReview: (wordId: number, result: 'pass' | 'fail') =>
    ipcRenderer.invoke('review:log', wordId, result),

  getEbbinghausRecommendations: (date: string) =>
    ipcRenderer.invoke('ebbinghaus:recommend', date),

  openFileDialog: () => ipcRenderer.invoke('dialog:openCsv')
})
