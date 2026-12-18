import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/Button'
import { PageSkeleton } from '../../components/Loading'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { EmptyState } from '../../components/EmptyState'
import { RatingStars } from '../../components/RatingStars'
import {
  createSession,
  getMySessions,
  getPeers,
  getSkillOptions,
  submitReview,
  updateSessionStatus,
} from './sessionsService'
import type {
  Peer,
  SessionReview,
  SessionRole,
  SessionWithDetails,
  SkillOption,
} from './sessionsService'

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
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
      <p className="form-subtitle">Pick a peer, a time and what you will cover.</p>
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

  const mentorName = session.partner?.full_name ?? 'your mentor'

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    // only the learner reviews, and the reviewee is always the mentor
    if (session.myRole !== 'learner') return
    setError('')
    setSaving(true)
    try {
      await submitReview(session.id, userId, session.mentor_id, rating, feedback.trim())
      onSaved()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <div>
        <p className="review-form-title">How was {mentorName} as a mentor?</p>
        <p className="review-form-hint">Rate their teaching quality. You can only review once.</p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="stars" role="radiogroup" aria-label="Teaching quality">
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
        aria-label="Feedback (optional)"
        placeholder={`What did ${mentorName} explain well? What could be clearer?`}
      />
      <Button type="submit" size="sm" isLoading={saving}>
        Submit review
      </Button>
    </form>
  )
}

function ReviewSummary({ label, review }: { label: string; review: SessionReview }) {
  return (
    <div className="session-review">
      <p className="session-review-label">{label}</p>
      <span className="rating">
        <RatingStars rating={review.rating} />
        <span>{review.rating}/5</span>
      </span>
      {review.feedback && <blockquote className="quote">{review.feedback}</blockquote>}
    </div>
  )
}

function CompletedReview({ session, userId, onSaved }: ReviewFormProps) {
  const partnerName = session.partner?.full_name ?? 'Unknown student'

  if (session.myRole === 'learner') {
    return session.learnerReview ? (
      <ReviewSummary label={`Your review of ${partnerName}`} review={session.learnerReview} />
    ) : (
      <ReviewForm session={session} userId={userId} onSaved={onSaved} />
    )
  }

  // mentors don't review; they see what their learner said
  return session.learnerReview ? (
    <ReviewSummary label={`${partnerName}'s review of you`} review={session.learnerReview} />
  ) : (
    <div className="session-review">
      <p className="session-review-label">{`${partnerName}'s review of you`}</p>
      <p className="session-review-empty">Not reviewed yet</p>
    </div>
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

  const date = new Date(session.scheduled_at)

  return (
    <article className={`card session-item session-item-${session.status}`}>
      <div className="date-tile" title={formatDate(session.scheduled_at)}>
        <span className="date-tile-month">
          {date.toLocaleDateString(undefined, { month: 'short' })}
        </span>
        <span className="date-tile-day">{date.getDate()}</span>
      </div>

      <div className="session-item-body">
        <div className="session-item-header">
          <div>
            <h3>{session.title}</h3>
            <p className="session-meta">
              {date.toLocaleDateString(undefined, { weekday: 'long' })} · {formatTime(session.scheduled_at)} ·{' '}
              {session.duration_minutes} min
              {session.skillName && <> · {session.skillName}</>}
            </p>
          </div>
          <span className={`status-badge status-${session.status}`}>{session.status}</span>
        </div>

        <div className="session-partner">
          <Avatar name={session.partner?.full_name} size="sm" />
          <span>
            {session.myRole === 'mentor' ? 'You teach ' : 'You learn from '}
            <strong>{session.partner?.full_name ?? 'Unknown student'}</strong>
          </span>
          <span className={session.myRole === 'mentor' ? 'chip chip-teach' : 'chip chip-learn'}>
            {session.myRole === 'mentor' ? 'Mentor' : 'Learner'}
          </span>
        </div>

        {session.notes && <p className="session-notes">{session.notes}</p>}

        {error && <div className="alert alert-error">{error}</div>}

        {session.status === 'scheduled' && (
          <div className="session-actions">
            {session.meeting_link && (
              <a
                href={session.meeting_link}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
              >
                Join meeting
                <Icon name="arrow-right" size={14} />
              </a>
            )}
            <Button
              size="sm"
              variant="secondary"
              icon="check"
              disabled={busy}
              onClick={() => changeStatus('completed')}
            >
              Mark as completed
            </Button>
            <Button size="sm" variant="ghost" icon="x" disabled={busy} onClick={() => changeStatus('cancelled')}>
              Cancel session
            </Button>
          </div>
        )}

        {session.status === 'completed' && (
          <CompletedReview session={session} userId={userId} onSaved={onChanged} />
        )}
      </div>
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

  if (loading) {
    return (
      <PageSkeleton
        title="Sessions"
        subtitle="Plan learning sessions with your peers. Learners review their mentor afterwards."
        label="Loading sessions..."
      />
    )
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Sessions</h1>
          <p>Plan learning sessions with your peers. Learners review their mentor afterwards.</p>
        </div>
        {!showForm && (
          <Button icon="plus" onClick={() => setShowForm(true)}>
            Schedule session
          </Button>
        )}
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
          <Icon name="calendar" size={15} />
          Upcoming
          <span className="tab-count">{upcoming.length}</span>
        </button>
        <button
          type="button"
          className={tab === 'history' ? 'tab active' : 'tab'}
          onClick={() => setTab('history')}
        >
          <Icon name="check" size={15} />
          History
          <span className="tab-count">{history.length}</span>
        </button>
      </div>

      {visible.length === 0 ? (
        tab === 'upcoming' ? (
          <EmptyState
            icon="calendar"
            title="No upcoming sessions"
            action={
              !showForm && (
                <Button icon="plus" onClick={() => setShowForm(true)}>
                  Schedule session
                </Button>
              )
            }
          >
            Schedule one with a peer to get started. Accepted requests are a good place to begin.
          </EmptyState>
        ) : (
          <EmptyState icon="check" title="No past sessions yet">
            Completed and cancelled sessions show up here. As a learner, you can review your mentor.
          </EmptyState>
        )
      ) : (
        <div className="stack">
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
