import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { useAppStore } from './store'
import { initializeMockData } from './utils/mockData'
import { userStorage } from './utils/storage'

function AppInitializer() {
  const init = useAppStore((state) => state.init)
  const user = useAppStore((state) => state.user)

  useEffect(() => {
    const currentUser = userStorage.getCurrent()
    if (currentUser) {
      initializeMockData(currentUser.id)
      init()
    }
  }, [init])

  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppInitializer />
  </StrictMode>,
)
