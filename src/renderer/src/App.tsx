import { useState } from 'react'

export default function App() {
  const [msg] = useState('ReciteTool Ready')
  return <div className="app"><h1>{msg}</h1></div>
}
