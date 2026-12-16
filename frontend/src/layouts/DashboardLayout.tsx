import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { Button } from '../components/Button'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'

interface NavbarProfile {
  full_name: string
  avatar_url: string | null
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [profile, setProfile] = useState<NavbarProfile | null>(null)

  const userId = user?.id

  // reload on page change so a new name or avatar saved on the profile page shows up
  useEffect(() => {
    if (!userId) return
    let active = true

    supabase
      .from('profiles')
      .select('full_name, avatar_url')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (active && data) setProfile(data)
      })

    return () => {
      active = false
    }
  }, [userId, location.pathname])

  const displayName =
    profile?.full_name ??
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email ??
    undefined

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
      <Navbar
        userName={displayName}
        avatarUrl={profile?.avatar_url}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
      />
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
