import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/Button'
import { Loading, PageSkeleton } from '../../components/Loading'
import { Avatar } from '../../components/Avatar'
import { Icon } from '../../components/Icon'
import { EmptyState } from '../../components/EmptyState'
import { shortName } from '../../utils/names'
import {
  getIncoming,
  getMessages,
  getSent,
  sendMessage,
  updateRequestStatus,
} from './requestsService'
import type { ExchangeRequestWithDetails, Message } from '../../types'

type Direction = 'incoming' | 'sent'

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function errorText(err: unknown) {
  return err instanceof Error ? err.message : 'Something went wrong, please try again.'
}

interface MessageThreadProps {
  request: ExchangeRequestWithDetails
  userId: string
  partnerName: string
  partnerAvatar: string | null
}

function MessageThread({ request, userId, partnerName, partnerAvatar }: MessageThreadProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const canSend = request.status === 'pending' || request.status === 'accepted'

  useEffect(() => {
    let active = true
    getMessages(request.id)
      .then((list) => {
        if (active) setMessages(list)
      })
      .catch((err) => {
        if (active) setError(errorText(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [request.id])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const text = content.trim()
    if (!text) return
    setError('')
    setSending(true)
    try {
      const saved = await sendMessage(request.id, userId, text)
      setMessages((current) => [...current, saved])
      setContent('')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="message-thread">
        <Loading label="Loading messages..." />
      </div>
    )
  }

  return (
    <div className="message-thread">
      {messages.length === 0 ? (
        <p className="thread-empty">
          <Icon name="message" size={16} />
          No messages yet. Say hello to {partnerName}.
        </p>
      ) : (
        <ul className="message-list">
          {messages.map((message) => {
            const mine = message.sender_id === userId
            return (
              <li key={message.id} className={mine ? 'message-row mine' : 'message-row'}>
                {!mine && <Avatar name={partnerName} src={partnerAvatar} size="sm" />}
                <div className="message">
                  <p className="message-text">{message.content}</p>
                  <p className="message-meta">
                    {mine ? 'You' : partnerName} · {formatDate(message.created_at)}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {canSend ? (
        <form className="composer" onSubmit={handleSubmit}>
          <textarea
            rows={1}
            maxLength={1000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Write to ${partnerName}...`}
            aria-label={`Message to ${partnerName}`}
          />
          <Button type="submit" isLoading={sending} disabled={!content.trim()} icon="arrow-right">
            Send
          </Button>
        </form>
      ) : (
        <p className="thread-closed">This request is {request.status}, so the thread is closed.</p>
      )}
    </div>
  )
}

interface RequestCardProps {
  request: ExchangeRequestWithDetails
  direction: Direction
  userId: string
  onChanged: () => void
}

function RequestCard({ request, direction, userId, onChanged }: RequestCardProps) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const partner = direction === 'incoming' ? request.sender : request.receiver
  const partnerName = partner?.full_name ?? 'Unknown student'

  // Teaching/learning from the current user's point of view
  const youTeach = direction === 'incoming' ? request.requestedSkillName : request.offeredSkillName
  const youLearn = direction === 'incoming' ? request.offeredSkillName : request.requestedSkillName

  async function changeStatus(status: 'accepted' | 'declined' | 'cancelled') {
    setError('')
    setBusy(true)
    try {
      await updateRequestStatus(request.id, status)
      onChanged()
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  // Clicking anywhere on the card toggles the thread, except on its own controls
  function handleCardClick(e: MouseEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest('button, a, input, textarea, select, form')) return
    setOpen((value) => !value)
  }

  return (
    <article
      className={open ? 'card request-card is-open' : 'card request-card'}
      onClick={handleCardClick}
    >
      <div className="request-card-header">
        <Avatar name={partnerName} src={partner?.avatar_url} size="lg" />
        <div className="request-card-identity">
          <h3>
            <span className="row-muted">{direction === 'incoming' ? 'From' : 'To'}</span> {partnerName}
          </h3>
          <p>
            {formatDate(request.created_at)}
            {partner?.major && <> · {partner.major}</>}
          </p>
        </div>
        <span className={`status-badge status-${request.status}`}>{request.status}</span>
      </div>

      <div className="swap">
        <span className="swap-side">
          <span className="swap-label">You teach</span>
          {youTeach ? (
            <span className="chip chip-teach">{youTeach}</span>
          ) : (
            <span className="skill-unspecified">Not specified</span>
          )}
        </span>
        <span className="swap-arrow" aria-hidden="true">
          ⇄
        </span>
        <span className="swap-side">
          <span className="swap-label">You learn</span>
          {youLearn ? (
            <span className="chip chip-learn">{youLearn}</span>
          ) : (
            <span className="skill-unspecified">Not specified</span>
          )}
        </span>
      </div>

      {request.message && <blockquote className="quote">{request.message}</blockquote>}

      {request.status === 'accepted' && (
        <div className="callout callout-success">
          <Icon name="calendar" size={18} />
          <span>Request accepted. Pick a time to learn together.</span>
          <Link to="/sessions" className="btn btn-secondary btn-sm">
            {`Schedule with ${shortName(partnerName, partnerName)}`}
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="request-card-actions">
        {request.status === 'pending' && direction === 'incoming' && (
          <>
            <Button size="sm" icon="check" disabled={busy} onClick={() => changeStatus('accepted')}>
              Accept
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon="x"
              disabled={busy}
              onClick={() => changeStatus('declined')}
            >
              Decline
            </Button>
          </>
        )}
        {request.status === 'pending' && direction === 'sent' && (
          <Button size="sm" variant="secondary" icon="x" disabled={busy} onClick={() => changeStatus('cancelled')}>
            Cancel request
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          icon="message"
          className="request-card-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Hide messages' : 'Messages'}
        </Button>
      </div>

      {open && (
        <MessageThread
          request={request}
          userId={userId}
          partnerName={partnerName}
          partnerAvatar={partner?.avatar_url ?? null}
        />
      )}
    </article>
  )
}

export default function RequestsPage() {
  const { user } = useAuth()
  const userId = user?.id ?? ''

  const [incoming, setIncoming] = useState<ExchangeRequestWithDetails[]>([])
  const [sent, setSent] = useState<ExchangeRequestWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Direction>('incoming')

  const loadRequests = useCallback(async () => {
    if (!userId) return
    try {
      const [incomingList, sentList] = await Promise.all([getIncoming(userId), getSent(userId)])
      setIncoming(incomingList)
      setSent(sentList)
      setError('')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  const visible = tab === 'incoming' ? incoming : sent
  const incomingPending = incoming.filter((r) => r.status === 'pending').length

  if (loading) {
    return (
      <PageSkeleton
        title="Requests"
        subtitle="Skill swap requests you have received and sent. Click a request to see its messages."
        label="Loading requests..."
        narrow
      />
    )
  }

  return (
    <section className="page page-narrow">
      <div className="page-header">
        <div>
          <h1>Requests</h1>
          <p>Skill swap requests you have received and sent. Click a request to see its messages.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        <button
          type="button"
          className={tab === 'incoming' ? 'tab active' : 'tab'}
          onClick={() => setTab('incoming')}
        >
          <Icon name="inbox" size={15} />
          Incoming
          <span className="tab-count">{incoming.length}</span>
          {incomingPending > 0 && <span className="tab-dot" aria-label={`${incomingPending} pending`} />}
        </button>
        <button
          type="button"
          className={tab === 'sent' ? 'tab active' : 'tab'}
          onClick={() => setTab('sent')}
        >
          <Icon name="arrow-right" size={15} />
          Sent
          <span className="tab-count">{sent.length}</span>
        </button>
      </div>

      {visible.length === 0 ? (
        tab === 'incoming' ? (
          <EmptyState icon="inbox" title="No requests yet">
            When someone wants to swap skills with you, it shows up here.
          </EmptyState>
        ) : (
          <EmptyState
            icon="arrow-right"
            title="You haven't sent any requests"
            action={
              <Link to="/matching" className="btn btn-primary">
                <Icon name="users" size={17} />
                Find a match
              </Link>
            }
          >
            Find a student whose skills fit yours and send them a request.
          </EmptyState>
        )
      ) : (
        <div className="stack">
          {visible.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              direction={tab}
              userId={userId}
              onChanged={loadRequests}
            />
          ))}
        </div>
      )}
    </section>
  )
}
