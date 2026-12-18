import { useState } from 'react'
import DebugConsole from './components/DebugConsole'
import LoginPage from './components/LoginPage'
import TimerPage from './components/TimerPage'

function App() {
  const [isTimerOpen, setIsTimerOpen] = useState(false)

  return (
    <>
      {isTimerOpen ? (
        <TimerPage />
      ) : (
        <LoginPage
          onContinue={() => {
            setIsTimerOpen(true)
          }}
        />
      )}
      {isTimerOpen && <DebugConsole />}
    </>
  )
}

export default App
