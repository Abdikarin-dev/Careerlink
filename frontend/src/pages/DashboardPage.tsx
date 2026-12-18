import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { PageSkeleton } from '../components/Loading'
import { Avatar } from '../components/Avatar'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { EmptyState } from '../components/EmptyState'
import { supabase } from '../lib/supabase'
import { shortName } from '../utils/names'
import { getMatches, hasSkills } from '../features/matching/matchingService'
import { getIncoming, getSent } from '../features/requests/requestsService'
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

type Tone = 'indigo' | 'amber' | 'sky' | 'green' | 'violet'

const QUICK_ACTIONS: { to: string; label: string; text: string; icon: IconName; tone: Tone }[] = [
  { to: '/skills', label: 'My skills', text: 'Add what you teach and learn', icon: 'sparkles', tone: 'violet' },
  { to: '/matching', label: 'Find matches', text: 'See who fits your skills', icon: 'users', tone: 'indigo' },
  { to: '/requests', label: 'Requests', text: 'Reply and send messages', icon: 'inbox', tone: 'amber' },
  { to: '/sessions', label: 'Sessions', text: 'Plan and rate sessions', icon: 'calendar', tone: 'green' },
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

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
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

  if (loading) {
    return (
      <PageSkeleton
        title="Dashboard"
        subtitle="Here is what is happening with your skill exchanges."
        layout="dashboard"
        count={2}
        label="Loading your dashboard..."
      />
    )
  }

  const displayName =
    data?.fullName ??
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email ??
    'there'
  const firstName = shortName(displayName)

  const quickActions = (
    <div className="action-grid">
      {QUICK_ACTIONS.map((action) => (
        <Link key={action.to} to={action.to} className="action-card">
          <span className={`icon-circle tone-${action.tone}`}>
            <Icon name={action.icon} size={18} />
          </span>
          <span className="action-card-text">
            <span className="action-card-title">{action.label}</span>
            <span className="action-card-desc">{action.text}</span>
          </span>
          <Icon name="arrow-right" size={16} className="action-card-arrow" />
        </Link>
      ))}
    </div>
  )

  const header = (
    <div className="page-header">
      <div className="greeting">
        <Avatar name={displayName} size="lg" />
        <div>
          <h1>{`${greeting()}, ${firstName}`}</h1>
          <p>Here is what is happening with your skill exchanges.</p>
        </div>
      </div>
      <Link to="/matching" className="btn btn-primary">
        <Icon name="users" size={17} />
        Find matches
      </Link>
    </div>
  )

  if (!data) {
    return (
      <section className="page">
        {header}
        <div className="alert alert-error">{`Could not load your dashboard: ${error}`}</div>
        <section className="section">
          <div className="section-header">
            <h2>Quick actions</h2>
          </div>
          {quickActions}
        </section>
      </section>
    )
  }

  const { matches, incoming, sent, skillsAdded } = data
  const stats: { label: string; value: number; to: string; icon: IconName; tone: Tone }[] = [
    { label: 'Matches', value: matches.length, to: '/matching', icon: 'users', tone: 'indigo' },
    {
      label: 'Pending incoming',
      value: incoming.filter((r) => r.status === 'pending').length,
      to: '/requests',
      icon: 'inbox',
      tone: 'amber',
    },
    {
      label: 'Sent, awaiting reply',
      value: sent.filter((r) => r.status === 'pending').length,
      to: '/requests',
      icon: 'message',
      tone: 'sky',
    },
    {
      label: 'Accepted requests',
      value: [...incoming, ...sent].filter((r) => r.status === 'accepted').length,
      to: '/sessions',
      icon: 'check',
      tone: 'green',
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
    <section className="page">
      {header}

      {error && <div className="alert alert-error">{error}</div>}

      {!skillsAdded && (
        <EmptyState
          icon="sparkles"
          title="Start by adding your skills"
          className="dashboard-cta"
          action={
            <Link to="/skills" className="btn btn-primary">
              <Icon name="plus" size={17} />
              Add your skills
            </Link>
          }
        >
          Tell us what you can teach and what you want to learn, and we will find peers for you.
        </EmptyState>
      )}

      <div className="stats-grid">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="stat-card">
            <span className={`icon-circle tone-${stat.tone}`}>
              <Icon name={stat.icon} size={18} />
            </span>
            <span className="stat-text">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card card-flush">
          <div className="card-header">
            <h2>Top matches</h2>
            <div className="card-header-actions">
              {topMatches.length > 0 && (
                <span className="legend legend-compact" aria-label="Chip colours">
                  <span className="chip chip-learn">You learn</span>
                  <span className="chip chip-teach">You teach</span>
                </span>
              )}
              <Link to="/matching" className="card-header-link">
                See all <Icon name="arrow-right" size={14} />
              </Link>
            </div>
          </div>
          {topMatches.length === 0 ? (
            <EmptyState icon="users" title="No matches yet" className="empty-state-compact">
              {skillsAdded
                ? 'Add more offered or wanted skills to reach more students.'
                : 'Your matches will show up here once you add skills.'}
            </EmptyState>
          ) : (
            <ul className="row-list">
              {topMatches.map((match) => (
                <li key={match.peer_id} className="row">
                  <Avatar name={match.full_name} src={match.avatar_url} size="md" />
                  <div className="row-main">
                    <p className="row-title">{match.full_name}</p>
                    <div className="chip-list">
                      {match.they_offer_you_want.map((name) => (
                        <span key={`learn-${name}`} className="chip chip-learn">
                          {name}
                        </span>
                      ))}
                      {match.they_want_you_offer.map((name) => (
                        <span key={`teach-${name}`} className="chip chip-teach">
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="score-pill" title="Match score">
                    {match.match_score}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card card-flush">
          <div className="card-header">
            <h2>Recent requests</h2>
            <Link to="/requests" className="card-header-link">
              View all <Icon name="arrow-right" size={14} />
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <EmptyState icon="inbox" title="No requests yet" className="empty-state-compact">
              <Link to="/matching">Send one to a match</Link> to start swapping skills.
            </EmptyState>
          ) : (
            <ul className="row-list">
              {recentRequests.map(({ request, direction }) => {
                const partner = direction === 'incoming' ? request.sender : request.receiver
                const hasSkills = Boolean(request.offeredSkillName || request.requestedSkillName)
                return (
                  <li key={request.id} className="row">
                    <Avatar name={partner?.full_name} src={partner?.avatar_url} size="md" />
                    <div className="row-main">
                      <p className="row-title">
                        <span className="row-muted">{direction === 'incoming' ? 'From' : 'To'}</span>{' '}
                        {partner?.full_name ?? 'Unknown student'}
                      </p>
                      <p className="row-meta">
                        {formatDate(request.created_at)}
                        {hasSkills && (
                          <>
                            {' · '}
                            <SkillName name={request.offeredSkillName} />
                            {' ⇄ '}
                            <SkillName name={request.requestedSkillName} />
                          </>
                        )}
                      </p>
                    </div>
                    <span className={`status-badge status-${request.status}`}>{request.status}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="section">
        <div className="section-header">
          <h2>Quick actions</h2>
        </div>
        {quickActions}
      </section>
    </section>
  )
}

// a skill name, or muted "Not specified" when the request left it empty
function SkillName({ name }: { name: string | null | undefined }) {
  return name ? <>{name}</> : <span className="skill-unspecified">Not specified</span>
}
