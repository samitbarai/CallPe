import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ZeroProvider } from '@rocicorp/zero/react'
import { schema } from './lib/zero-schema'
import { AuthProvider } from './contexts/AuthContext'
import './styles/index.css'
import App from './App.tsx'

const server = import.meta.env.VITE_ZERO_SERVER_URL || 'http://localhost:4848'
const auth = undefined // Phase 1: No JWT, using simple user selection

// Get userID from localStorage or use guest
const storedUser = localStorage.getItem('callpe_user')
let userID = 'guest'
if (storedUser) {
  try {
    const user = JSON.parse(storedUser)
    userID = user.id
  } catch (e) {
    console.error('Failed to parse stored user:', e)
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ZeroProvider {...{ userID, auth, server, schema }}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ZeroProvider>
    </BrowserRouter>
  </StrictMode>,
)
