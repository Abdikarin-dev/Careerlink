import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/Button'
import { PageSkeleton } from '../../components/Loading'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { EmptyState } from '../../components/EmptyState'
import { getMatchedPeers } from './matchingService'
import type { MatchedPeer } from './matchingService'
import { createExchangeRequest } from '../requests/requestsService'

// Scores of this size or more fill the ring completely
const SCORE_FOR_FULL_RING = 12

function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Something went wrong, please try again.'
}

function ScoreRing({ score }: { score: number }) {
  const radius = 20
  const circumference = 2 * Math.PI * radius
  const filled = Math.min(score / SCORE_FOR_FULL_RING, 1) * circumference
  return (
    <div className="score-ring" title={`Match score ${score}`}>
      <svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true">
        <circle className="score-ring-track" cx="24" cy="24" r={radius} />
        <circle
          className="score-ring-fill"
          cx="24"
          cy="24"
          r={radius}
          strokeDasharray={`${filled} ${circumference}`}
        />
      </svg>
      <span className="score-ring-value">{score}</span>
      <span className="sr-only">Match score {score}</span>
    </div>
  )
}

function Rating({ peer }: { peer: MatchedPeer }) {
  if (!peer.rating || peer.rating.total_reviews === 0) {
    return <span className="rating rating-empty">No ratings yet</span>
  }
  const average = peer.rating.average_rating
  const count = peer.rating.total_reviews
  return (
    <span className="rating" aria-label={`Rated ${average.toFixed(1)} out of 5 from ${count} reviews`}>
      <span className="rating-stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((value) => (
          <Icon
            key={value}
            name="star"
            size={14}
            className={value <= Math.round(average) ? 'is-filled' : undefined}
          />
        ))}
      </span>
      <span aria-hidden="true">
        {average.toFixed(1)} <span className="rating-count">({count})</span>
      </span>
    </span>
  )
}

interface RequestFormProps {
  peer: MatchedPeer
  userId: string
  onSent: () => void
  onCancel: () => void
}

function RequestForm({ peer, userId, onSent, onCancel }: RequestFormProps) {
  const [offeredSkillId, setOfferedSkillId] = useState(peer.canTeach[0]?.id ?? '')
  const [requestedSkillId, setRequestedSkillId] = useState(peer.canLearn[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!offeredSkillId && !requestedSkillId) {
      setError('Choose at least one skill to offer or request.')
      return
    }

    setSaving(true)
    try {
      await createExchangeRequest(userId, {
        receiverId: peer.peer_id,
        offeredSkillId: offeredSkillId || null,
        requestedSkillId: requestedSkillId || null,
        message: message.trim(),
      })
      onSent()
    } catch (err) {
      setError(errorText(err))
      setSaving(false)
    }
  }

  return (
    <form className="inline-form" onSubmit={handleSubmit} noValidate>
      <p className="inline-form-title">Send a request to {peer.full_name}</p>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-grid">
        <label>
          I offer to teach
          <select value={offeredSkillId} onChange={(e) => setOfferedSkillId(e.target.value)}>
            <option value="">Nothing specific</option>
            {peer.canTeach.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          I want to learn
          <select value={requestedSkillId} onChange={(e) => setRequestedSkillId(e.target.value)}>
            <option value="">Nothing specific</option>
            {peer.canLearn.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>
        </label>

        <label className="full">
          Message (optional)
          <textarea
            rows={3}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Say hi to ${peer.full_name} and suggest when you could meet.`}
          />
        </label>
      </div>

      <div className="form-actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={saving} icon="arrow-right">
          Send request
        </Button>
      </div>
    </form>
  )
}

interface SkillChipsProps {
  label: string
  skills: string[]
  tone: 'learn' | 'teach'
}

function SkillChips({ label, skills, tone }: SkillChipsProps) {
  if (skills.length === 0) return null
  return (
    <div className="chip-group">
      <span className="chip-group-label">{label}</span>
      <div className="chip-list">
        {skills.map((name) => (
          <span key={name} className={`chip chip-${tone}`}>
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}

interface MatchCardProps {
  peer: MatchedPeer
  userId: string
  onSent: (peerId: string) => void
}

function MatchCard({ peer, userId, onSent }: MatchCardProps) {
  const [showForm, setShowForm] = useState(false)

  return (
    <article className="card match-card">
      <div className="match-card-header">
        <Avatar name={peer.full_name} src={peer.avatar_url} size="lg" />
        <div className="match-card-identity">
          <h3>{peer.full_name}</h3>
          <p>{peer.major ?? 'Major not set'}</p>
          <Rating peer={peer} />
        </div>
        <ScoreRing score={peer.match_score} />
      </div>

      <div className="match-card-skills">
        <SkillChips label="You learn" skills={peer.they_offer_you_want} tone="learn" />
        <SkillChips label="You teach" skills={peer.they_want_you_offer} tone="teach" />
      </div>

      {peer.hasPendingRequest ? (
        <div className="match-card-footer">
          <span className="badge badge-warning">
            <Icon name="check" size={13} strokeWidth={2.25} />
            Request pending
          </span>
          <Link to="/requests" className="card-header-link">
            View request <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      ) : showForm ? (
        <RequestForm
          peer={peer}
          userId={userId}
          onCancel={() => setShowForm(false)}
          onSent={() => {
            setShowForm(false)
            onSent(peer.peer_id)
          }}
        />
      ) : (
        <div className="match-card-footer">
          <Button icon="message" block onClick={() => setShowForm(true)}>
            Send request
          </Button>
        </div>
      )}
    </article>
  )
}

export default function MatchingPage() {
  const { user } = useAuth()
  const userId = user?.id ?? ''

  const [peers, setPeers] = useState<MatchedPeer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadMatches = useCallback(async () => {
    if (!userId) return
    try {
      setPeers(await getMatchedPeers(userId))
      setError('')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadMatches()
  }, [loadMatches])

  function handleSent(peerId: string) {
    const peer = peers.find((p) => p.peer_id === peerId)
    setPeers((current) =>
      current.map((p) => (p.peer_id === peerId ? { ...p, hasPendingRequest: true } : p)),
    )
    setSuccess(`Request sent to ${peer?.full_name ?? 'your peer'}.`)
  }

  if (loading) {
    return (
      <PageSkeleton
        title="Matching"
        subtitle="Students whose skills fit yours, best matches first."
        layout="grid"
        count={4}
        label="Finding your matches..."
      />
    )
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Matching</h1>
          <p>Students whose skills fit yours, best matches first.</p>
        </div>
        {peers.length > 0 && (
          <div className="legend" aria-label="Chip colours">
            <span className="chip chip-learn">You learn</span>
            <span className="chip chip-teach">You teach</span>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && (
        <div className="alert alert-success">
          <Icon name="check" size={16} />
          {success}
        </div>
      )}

      {!error && peers.length === 0 ? (
        <EmptyState
          icon="users"
          title="No matches yet"
          action={
            <Link to="/skills" className="btn btn-primary">
              <Icon name="plus" size={17} />
              Add skills
            </Link>
          }
        >
          Add skills to your profile to find matches. We pair you with students who want what you
          offer and offer what you want.
        </EmptyState>
      ) : (
        <div className="match-grid">
          {peers.map((peer) => (
            <MatchCard key={peer.peer_id} peer={peer} userId={userId} onSent={handleSent} />
          ))}
        </div>
      )}
    </section>
  )
}
