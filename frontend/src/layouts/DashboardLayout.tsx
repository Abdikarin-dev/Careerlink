import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { getNotifications } from '../features/notifications/notificationsService'
import type { LayoutContext } from './layoutContext'

interface NavbarProfile {
  full_name: string
  avatar_url: string | null
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/profile': 'Profile',
  '/skills': 'Skills',
  '/matching': 'Matching',
  '/requests': 'Requests',
  '/sessions': 'Sessions',
  '/notifications': 'Notifications',
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // mobile drawer only; the sidebar is always shown on wide screens
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [profile, setProfile] = useState<NavbarProfile | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  // bumped by the profile page after a save so the name and avatar update straight away
  const [profileVersion, setProfileVersion] = useState(0)
  const refreshProfile = useCallback(() => setProfileVersion((v) => v + 1), [])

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
  }, [userId, location.pathname, profileVersion])

  // unread count for the bell, refreshed on page change like the profile above
  useEffect(() => {
    if (!userId) return
    let active = true

    getNotifications(userId)
      .then((items) => {
        if (active) setUnreadCount(items.filter((item) => !item.is_read).length)
      })
      .catch(() => {
        // the bell is optional; the notifications page shows real errors
      })

    return () => {
      active = false
    }
  }, [userId, location.pathname])

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!sidebarOpen) return
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [sidebarOpen])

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
      <Sidebar
        isOpen={sidebarOpen}
        onNavigate={() => setSidebarOpen(false)}
        userName={displayName}
        userEmail={user?.email}
        avatarUrl={profile?.avatar_url}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />
      {sidebarOpen && (
        <div className="sidebar-backdrop" aria-hidden="true" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="app-main">
        <Navbar
          title={PAGE_TITLES[location.pathname]}
          userName={displayName}
          avatarUrl={profile?.avatar_url}
          unreadCount={unreadCount}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />
        <main className="app-content">
          <Outlet context={{ refreshProfile } satisfies LayoutContext} />
        </main>
      </div>
    </div>
  )
}
