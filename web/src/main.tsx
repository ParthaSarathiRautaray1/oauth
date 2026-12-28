import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import { AuthProvider, Protected } from './auth'
import { NetworkLog } from './components/NetworkLog'
import { Dashboard } from './pages/Dashboard'
import { Login } from './pages/Login'
import './index.css'

// Every page: the page itself on the left, the network log on the right
function Layout() {
  return (
    <div className="page">
      <header className="top">
        <h1>Auth lab</h1>
        <p className="muted">Gate 04 · login screen and dashboard</p>
      </header>
      <main className="grid">
        <Outlet />
        <NetworkLog />
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
