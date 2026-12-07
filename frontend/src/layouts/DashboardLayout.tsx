import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { Button } from '../components/Button'
import { useAuth } from '../hooks/useAuth'

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? undefined

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="app-shell">
      <Navbar userName={displayName} onToggleSidebar={() => setSidebarOpen((open) => !open)} />
      <div className="app-body">
        <Sidebar isOpen={sidebarOpen} />
        <main className="app-content">
          <div className="app-toolbar">
            <Button variant="outline" size="sm" onClick={handleLogout} isLoading={loggingOut}>
              Log out
            </Button>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
