import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Loading'
import {
  createSession,
  getMySessions,
  getPeers,
  getSkillOptions,
  submitReview,
  updateSessionStatus,
} from './sessionsService'
import type { Peer, SessionRole, SessionWithDetails, SkillOption } from './sessionsService'

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Something went wrong, please try again.'
}

interface ScheduleFormProps {
  userId: string
  onCreated: () => void
  onCancel: () => void
}

function ScheduleForm({ userId, onCreated, onCancel }: ScheduleFormProps) {
  const [peers, setPeers] = useState<Peer[]>([])
  const [skills, setSkills] = useState<SkillOption[]>([])
  const [partnerId, setPartnerId] = useState('')
  const [search, setSearch] = useState('')
  const [myRole, setMyRole] = useState<SessionRole>('mentor')
  const [title, setTitle] = useState('')
  const [skillId, setSkillId] = useState('')
  const [dateTime, setDateTime] = useState('')
  const [duration, setDuration] = useState(60)
  const [meetingLink, setMeetingLink] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([getPeers(userId), getSkillOptions()])
      .then(([peerList, skillList]) => {
        setPeers(peerList)
        setSkills(skillList)
      })
      .catch((err) => setError(errorText(err)))
  }, [userId])

  function matchesSearch(peer: Peer, text: string) {
    const query = text.trim().toLowerCase()
    if (!query) return true
    return (
      peer.full_name.toLowerCase().includes(query) ||
      (peer.major ?? '').toLowerCase().includes(query)
    )
  }

  // keep the selected peer in the list even if it no longer matches the search
  const filteredPeers = peers.filter((peer) => matchesSearch(peer, search) || peer.id === partnerId)

  function handleSearchChange(value: string) {
    setSearch(value)
    const matches = peers.filter((peer) => matchesSearch(peer, value))
    if (value.trim() && matches.length === 1) {
      setPartnerId(matches[0].id)
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!partnerId || !title.trim() || !dateTime) {
      setError('Please choose a peer, a title and a date.')
      return
    }
    const scheduledAt = new Date(dateTime)
    if (scheduledAt.getTime() <= Date.now()) {
      setError('The session must be in the future.')
      return
    }

    setSaving(true)
    try {
      await createSession(userId, {
        partnerId,
        myRole,
        title: title.trim(),
        scheduledAt: scheduledAt.toISOString(),
        durationMinutes: duration,
        skillId: skillId || null,
        meetingLink: meetingLink.trim(),
        notes: notes.trim(),
      })
      onCreated()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="session-form" onSubmit={handleSubmit} noValidate>
      <h3>Schedule a session</h3>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-grid">
        <label className="full">
          Find a peer
          <input
            type="search"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name or major"
          />
        </label>

        <label>
          Peer
          <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
            <option value="">
              {search.trim()
                ? `${filteredPeers.length} student${filteredPeers.length === 1 ? '' : 's'} found`
                : 'Choose a student'}
            </option>
            {filteredPeers.map((peer) => (
              <option key={peer.id} value={peer.id}>
                {peer.full_name}
                {peer.major ? ` (${peer.major})` : ''}
              </option>
            ))}
          </select>
        </label>

        <label>
          My role
          <select value={myRole} onChange={(e) => setMyRole(e.target.value as SessionRole)}>
            <option value="mentor">I teach (mentor)</option>
            <option value="learner">I learn (learner)</option>
          </select>
        </label>

        <label className="full">
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Intro to React hooks"
          />
        </label>

        <label>
          Skill (optional)
          <select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            <option value="">No specific skill</option>
            {skills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date and time
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
          />
        </label>

        <label>
          Duration
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>1 hour</option>
            <option value={90}>1 hour 30</option>
            <option value={120}>2 hours</option>
          </select>
        </label>

        <label>
          Meeting link (optional)
          <input
            type="url"
            value={meetingLink}
            onChange={(e) => setMeetingLink(e.target.value)}
            placeholder="https://meet.google.com/..."
          />
        </label>

        <label className="full">
          Notes (optional)
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What will you cover?"
          />
        </label>
      </div>

      <div className="form-actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={saving}>
          Schedule
        </Button>
      </div>
    </form>
  )
}

interface ReviewFormProps {
  session: SessionWithDetails
  userId: string
  onSaved: () => void
}

function ReviewForm({ session, userId, onSaved }: ReviewFormProps) {
  const [rating, setRating] = useState(5)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!session.partner) return
    setError('')
    setSaving(true)
    try {
      await submitReview(session.id, userId, session.partner.id, rating, feedback.trim())
      onSaved()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="stars" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={value <= rating ? 'star active' : 'star'}
            onClick={() => setRating(value)}
            aria-label={`${value} star${value > 1 ? 's' : ''}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        rows={2}
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder={`How was your session with ${session.partner?.full_name ?? 'your peer'}?`}
      />
      <Button type="submit" size="sm" isLoading={saving}>
        Submit rating
      </Button>
    </form>
  )
}

interface SessionCardProps {
  session: SessionWithDetails
  userId: string
  onChanged: () => void
}

function SessionCard({ session, userId, onChanged }: SessionCardProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function changeStatus(status: 'completed' | 'cancelled') {
    setError('')
    setBusy(true)
    try {
      await updateSessionStatus(session.id, status)
      onChanged()
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  return (
    <article className="session-card">
      <div className="session-card-header">
        <h3>{session.title}</h3>
        <span className={`status-badge status-${session.status}`}>{session.status}</span>
      </div>

      <p className="session-meta">
        {formatDate(session.scheduled_at)} · {session.duration_minutes} min
      </p>
      <p className="session-meta">
        {session.myRole === 'mentor' ? 'You teach ' : 'You learn from '}
        <strong>{session.partner?.full_name ?? 'Unknown student'}</strong>
        {session.skillName && <> · {session.skillName}</>}
      </p>

      {session.notes && <p className="session-notes">{session.notes}</p>}

      {session.meeting_link && session.status === 'scheduled' && (
        <a href={session.meeting_link} target="_blank" rel="noreferrer" className="session-link">
          Join meeting
        </a>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {session.status === 'scheduled' && (
        <div className="session-actions">
          <Button size="sm" variant="outline" disabled={busy} onClick={() => changeStatus('completed')}>
            Mark as completed
          </Button>
          <Button size="sm" variant="danger" disabled={busy} onClick={() => changeStatus('cancelled')}>
            Cancel session
          </Button>
        </div>
      )}

      {session.status === 'completed' &&
        (session.myRating ? (
          <p className="session-rated">You rated this session {session.myRating}/5 ★</p>
        ) : (
          <ReviewForm session={session} userId={userId} onSaved={onChanged} />
        ))}
    </article>
  )
}

export default function SessionsPage() {
  const { user } = useAuth()
  const userId = user?.id ?? ''

  const [sessions, setSessions] = useState<SessionWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [tab, setTab] = useState<'upcoming' | 'history'>('upcoming')

  const loadSessions = useCallback(async () => {
    if (!userId) return
    try {
      setSessions(await getMySessions(userId))
      setError('')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  const upcoming = sessions.filter((s) => s.status === 'scheduled')
  const history = sessions
    .filter((s) => s.status !== 'scheduled')
    .sort((a, b) => b.scheduled_at.localeCompare(a.scheduled_at))
  const visible = tab === 'upcoming' ? upcoming : history

  if (loading) return <Loading label="Loading sessions..." />

  return (
    <section className="sessions-page">
      <div className="page-header">
        <div>
          <h1>Sessions</h1>
          <p>Plan learning sessions with your peers and rate them afterwards.</p>
        </div>
        {!showForm && <Button onClick={() => setShowForm(true)}>+ Schedule session</Button>}
      </div>

      {showForm && (
        <ScheduleForm
          userId={userId}
          onCancel={() => setShowForm(false)}
          onCreated={() => {
            setShowForm(false)
            setTab('upcoming')
            loadSessions()
          }}
        />
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        <button
          type="button"
          className={tab === 'upcoming' ? 'tab active' : 'tab'}
          onClick={() => setTab('upcoming')}
        >
          Upcoming ({upcoming.length})
        </button>
        <button
          type="button"
          className={tab === 'history' ? 'tab active' : 'tab'}
          onClick={() => setTab('history')}
        >
          History ({history.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="empty-state">
          {tab === 'upcoming'
            ? 'No upcoming sessions. Schedule one with a peer to get started.'
            : 'No past sessions yet.'}
        </p>
      ) : (
        <div className="session-list">
          {visible.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              userId={userId}
              onChanged={loadSessions}
            />
          ))}
        </div>
      )}
    </section>
  )
}
