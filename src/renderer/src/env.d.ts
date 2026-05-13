/// <reference types="vite/client" />

declare global {
  interface Window {
    api: { ping: () => string }
  }
}

export {}
