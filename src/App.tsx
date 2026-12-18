import { useState } from 'react'
import DebugConsole from './components/DebugConsole'
import LoginPage from './components/LoginPage'
import TimerPage from './components/TimerPage'

function App() {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [username, setUsername] = useState('')

  return (
    <>
      {isPreviewOpen ? (
        <TimerPage username={username} />
      ) : (
        <LoginPage
          onContinue={(name) => {
            setUsername(name)
            setIsPreviewOpen(true)
          }}
        />
      )}
      <DebugConsole />
    </>
  )
}

export default App
