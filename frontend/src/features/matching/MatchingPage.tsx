import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Loading'
import { getMatchedPeers } from './matchingService'
import type { MatchedPeer } from './matchingService'
import { createExchangeRequest } from '../requests/requestsService'

function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Something went wrong, please try again.'
}

function formatRating(peer: MatchedPeer) {
  if (!peer.rating || peer.rating.total_reviews === 0) return 'No ratings yet'
  const count = peer.rating.total_reviews
  return `★ ${peer.rating.average_rating.toFixed(1)} (${count} review${count === 1 ? '' : 's'})`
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
    <form className="session-form" onSubmit={handleSubmit} noValidate>
      <h3>Send a request to {peer.full_name}</h3>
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
        <Button type="submit" isLoading={saving}>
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
  const colorClass = tone === 'learn' ? 'status-completed' : 'status-scheduled'
  return (
    <div className="skill-chip-row">
      <p className="session-meta">{label}</p>
      <div className="skill-chips">
        {skills.map((name) => (
          <span key={name} className={`status-badge ${colorClass} skill-chip`}>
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
    <article className="session-card">
      <div className="session-card-header">
        <h3>{peer.full_name}</h3>
        <span className="status-badge status-scheduled">Match score {peer.match_score}</span>
      </div>

      <p className="session-meta">
        {peer.major ?? 'Major not set'} · {formatRating(peer)}
      </p>

      <SkillChips label="They offer, you want" skills={peer.they_offer_you_want} tone="learn" />
      <SkillChips label="They want, you offer" skills={peer.they_want_you_offer} tone="teach" />

      {peer.hasPendingRequest ? (
        <p className="session-rated">Request pending</p>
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
        <div className="session-actions">
          <Button size="sm" onClick={() => setShowForm(true)}>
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

  if (loading) return <Loading label="Finding your matches..." />

  return (
    <section className="sessions-page">
      <div className="page-header">
        <div>
          <h1>Matching</h1>
          <p>Students whose skills fit yours, best matches first.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {!error && peers.length === 0 ? (
        <p className="empty-state">
          Add skills to your profile to find matches. <Link to="/skills">Go to Skills</Link>
        </p>
      ) : (
        <div className="session-list">
          {peers.map((peer) => (
            <MatchCard key={peer.peer_id} peer={peer} userId={userId} onSent={handleSent} />
          ))}
        </div>
      )}
    </section>
  )
}
