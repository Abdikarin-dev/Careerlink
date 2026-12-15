import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/Button'
import { Loading } from '../../components/Loading'
import {
  getIncoming,
  getMessages,
  getSent,
  REQUEST_STATUS_CLASS,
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
}

function MessageThread({ request, userId, partnerName }: MessageThreadProps) {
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

  if (loading) return <Loading label="Loading messages..." />

  return (
    <div className="message-thread">
      {messages.length === 0 ? (
        <p className="session-meta">No messages yet.</p>
      ) : (
        <ul className="message-list">
          {messages.map((message) => {
            const mine = message.sender_id === userId
            return (
              <li key={message.id} className={mine ? 'message mine' : 'message'}>
                <p className="session-meta">
                  <strong>{mine ? 'You' : partnerName}</strong> · {formatDate(message.created_at)}
                </p>
                <p className="session-notes">{message.content}</p>
              </li>
            )
          })}
        </ul>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {canSend ? (
        <form className="review-form" onSubmit={handleSubmit}>
          <textarea
            rows={2}
            maxLength={1000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Write to ${partnerName}...`}
          />
          <Button type="submit" size="sm" isLoading={sending} disabled={!content.trim()}>
            Send
          </Button>
        </form>
      ) : (
        <p className="session-meta">This request is {request.status}, so the thread is closed.</p>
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
    <article className="session-card request-card" onClick={handleCardClick}>
      <div className="session-card-header">
        <h3>
          {direction === 'incoming' ? 'From ' : 'To '}
          {partnerName}
        </h3>
        <span className={`status-badge ${REQUEST_STATUS_CLASS[request.status]}`}>{request.status}</span>
      </div>

      <p className="session-meta">
        {formatDate(request.created_at)}
        {partner?.major && <> · {partner.major}</>}
      </p>
      <p className="session-meta">
        You teach <strong>{youTeach ?? 'nothing specific'}</strong> · You learn{' '}
        <strong>{youLearn ?? 'nothing specific'}</strong>
      </p>

      {request.message && <p className="session-notes">“{request.message}”</p>}

      {request.status === 'accepted' && (
        <Link to="/sessions" className="session-link">
          Accepted: schedule a session with {partnerName} →
        </Link>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="session-actions">
        {request.status === 'pending' && direction === 'incoming' && (
          <>
            <Button size="sm" disabled={busy} onClick={() => changeStatus('accepted')}>
              Accept
            </Button>
            <Button size="sm" variant="danger" disabled={busy} onClick={() => changeStatus('declined')}>
              Decline
            </Button>
          </>
        )}
        {request.status === 'pending' && direction === 'sent' && (
          <Button size="sm" variant="danger" disabled={busy} onClick={() => changeStatus('cancelled')}>
            Cancel request
          </Button>
        )}
        <Button
          size="sm"
          variant="outline"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Hide messages' : 'Messages'}
        </Button>
      </div>

      {open && <MessageThread request={request} userId={userId} partnerName={partnerName} />}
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

  if (loading) return <Loading label="Loading requests..." />

  return (
    <section className="sessions-page">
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
          Incoming ({incoming.length})
        </button>
        <button
          type="button"
          className={tab === 'sent' ? 'tab active' : 'tab'}
          onClick={() => setTab('sent')}
        >
          Sent ({sent.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="empty-state">
          {tab === 'incoming' ? (
            'No requests yet. When someone wants to swap skills with you, it shows up here.'
          ) : (
            <>
              You haven't sent any requests. <Link to="/matching">Find a match</Link> to get
              started.
            </>
          )}
        </p>
      ) : (
        <div className="session-list">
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
