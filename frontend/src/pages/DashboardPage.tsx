import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Loading } from '../components/Loading'
import { supabase } from '../lib/supabase'
import { getMatches, hasSkills } from '../features/matching/matchingService'
import { getIncoming, getSent, REQUEST_STATUS_CLASS } from '../features/requests/requestsService'
import type { ExchangeRequestWithDetails, SkillMatch } from '../types'

interface RecentRequest {
  request: ExchangeRequestWithDetails
  direction: 'incoming' | 'sent'
}

interface DashboardData {
  fullName: string | null
  skillsAdded: boolean
  matches: SkillMatch[]
  incoming: ExchangeRequestWithDetails[]
  sent: ExchangeRequestWithDetails[]
}

const QUICK_LINKS = [
  { to: '/skills', label: 'My skills' },
  { to: '/matching', label: 'Find matches' },
  { to: '/requests', label: 'Requests' },
  { to: '/sessions', label: 'Sessions' },
]

function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Something went wrong, please try again.'
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

// Only the name is needed here, and a missing name should not break the dashboard
async function getFullName(userId: string): Promise<string | null> {
  const { data } = await supabase.from('profiles').select('full_name').eq('id', userId).maybeSingle()
  return data?.full_name ?? null
}

function skillsLine(match: SkillMatch) {
  const parts: string[] = []
  if (match.they_offer_you_want.length > 0) {
    parts.push(`You learn ${match.they_offer_you_want.join(', ')}`)
  }
  if (match.they_want_you_offer.length > 0) {
    parts.push(`You teach ${match.they_want_you_offer.join(', ')}`)
  }
  return parts.join(' · ')
}

export default function DashboardPage() {
  const { user } = useAuth()
  const userId = user?.id ?? ''

  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!userId) return
    try {
      const [fullName, skillsAdded, matches, incoming, sent] = await Promise.all([
        getFullName(userId).catch(() => null),
        hasSkills(userId),
        getMatches(userId),
        getIncoming(userId),
        getSent(userId),
      ])
      setData({ fullName, skillsAdded, matches, incoming, sent })
      setError('')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  if (loading) return <Loading label="Loading your dashboard..." />

  const displayName =
    data?.fullName ??
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email ??
    'there'

  const quickLinks = (
    <div className="session-actions">
      {QUICK_LINKS.map((link) => (
        <Link key={link.to} to={link.to} className="btn btn-ghost">
          {link.label}
        </Link>
      ))}
    </div>
  )

  if (!data) {
    return (
      <section className="sessions-page">
        <div className="page-header">
          <div>
            <h1>Welcome, {displayName}</h1>
          </div>
        </div>
        <div className="alert alert-error">Could not load your dashboard: {error}</div>
        {quickLinks}
      </section>
    )
  }

  const { matches, incoming, sent, skillsAdded } = data
  const stats = [
    { label: 'Matches', value: matches.length, to: '/matching' },
    {
      label: 'Pending incoming requests',
      value: incoming.filter((r) => r.status === 'pending').length,
      to: '/requests',
    },
    {
      label: 'Sent requests pending',
      value: sent.filter((r) => r.status === 'pending').length,
      to: '/requests',
    },
    {
      label: 'Accepted requests',
      value: [...incoming, ...sent].filter((r) => r.status === 'accepted').length,
      to: '/sessions',
    },
  ]

  const topMatches = matches.slice(0, 3)
  const recentRequests: RecentRequest[] = [
    ...incoming.map((request) => ({ request, direction: 'incoming' as const })),
    ...sent.map((request) => ({ request, direction: 'sent' as const })),
  ]
    .sort((a, b) => b.request.created_at.localeCompare(a.request.created_at))
    .slice(0, 3)

  return (
    <section className="sessions-page">
      <div className="page-header">
        <div>
          <h1>Welcome back, {displayName}</h1>
          <p>Here is what is happening with your skill exchanges.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {!skillsAdded && (
        <div className="empty-state dashboard-cta">
          <h2>Start by adding your skills</h2>
          <p>Tell us what you can teach and what you want to learn, and we will find peers for you.</p>
          <Link to="/skills" className="btn btn-primary">
            Add your skills
          </Link>
        </div>
      )}

      <div className="features dashboard-stats">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="feature-card stat-card">
            <h3>{stat.value}</h3>
            <p>{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="page-header">
        <h2>Top matches</h2>
        <Link to="/matching">See all →</Link>
      </div>
      {topMatches.length === 0 ? (
        <p className="empty-state">
          {skillsAdded
            ? 'No matches yet. Add more offered or wanted skills to reach more students.'
            : 'Your matches will show up here once you add skills.'}
        </p>
      ) : (
        <div className="session-list">
          {topMatches.map((match) => (
            <article key={match.peer_id} className="session-card">
              <div className="session-card-header">
                <h3>{match.full_name}</h3>
                <span className="status-badge status-scheduled">Score {match.match_score}</span>
              </div>
              {match.major && <p className="session-meta">{match.major}</p>}
              <p className="session-meta">{skillsLine(match)}</p>
            </article>
          ))}
        </div>
      )}

      <div className="page-header dashboard-section">
        <h2>Recent requests</h2>
        <Link to="/requests">View all →</Link>
      </div>
      {recentRequests.length === 0 ? (
        <p className="empty-state">
          No requests yet. <Link to="/matching">Send one to a match</Link> to start swapping skills.
        </p>
      ) : (
        <div className="session-list">
          {recentRequests.map(({ request, direction }) => {
            const partner = direction === 'incoming' ? request.sender : request.receiver
            const skills = [request.offeredSkillName, request.requestedSkillName]
              .filter(Boolean)
              .join(' ⇄ ')
            return (
              <article key={request.id} className="session-card">
                <div className="session-card-header">
                  <h3>
                    {direction === 'incoming' ? 'From ' : 'To '}
                    {partner?.full_name ?? 'Unknown student'}
                  </h3>
                  <span className={`status-badge ${REQUEST_STATUS_CLASS[request.status]}`}>
                    {request.status}
                  </span>
                </div>
                <p className="session-meta">
                  {formatDate(request.created_at)}
                  {skills && <> · {skills}</>}
                </p>
              </article>
            )
          })}
        </div>
      )}

      <div className="page-header dashboard-section">
        <h2>Quick links</h2>
      </div>
      {quickLinks}
    </section>
  )
}
