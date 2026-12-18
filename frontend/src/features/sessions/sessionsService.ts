import { supabase } from '../../lib/supabase'
import type { Database, SessionStatus } from '../../lib/supabase'

type SessionRow = Database['public']['Tables']['sessions']['Row']

export type SessionRole = 'mentor' | 'learner'

export interface Peer {
  id: string
  full_name: string
  major: string | null
}

export interface SkillOption {
  id: string
  name: string
}

export interface SessionReview {
  rating: number
  feedback: string | null
  created_at: string
}

export interface SessionWithDetails extends SessionRow {
  partner: Peer | null
  myRole: SessionRole
  skillName: string | null
  // Only the learner reviews the mentor, once per session.
  // learnerReview is that review: written by me when I'm the learner,
  // or about me when I'm the mentor. null until the learner submits it.
  learnerReview: SessionReview | null
}

export interface NewSessionInput {
  partnerId: string
  myRole: SessionRole
  title: string
  scheduledAt: string
  durationMinutes: number
  skillId: string | null
  meetingLink: string
  notes: string
}

export async function getMySessions(userId: string): Promise<SessionWithDetails[]> {
  const { data: sessions, error } = await supabase
    .from('sessions')
    .select('*')
    .or(`mentor_id.eq.${userId},learner_id.eq.${userId}`)
    .order('scheduled_at', { ascending: true })

  if (error) throw error
  if (!sessions || sessions.length === 0) return []

  const partnerIds = [
    ...new Set(sessions.map((s) => (s.mentor_id === userId ? s.learner_id : s.mentor_id))),
  ]
  const skillIds = [
    ...new Set(sessions.map((s) => s.skill_id).filter((id): id is string => Boolean(id))),
  ]
  const sessionIds = sessions.map((s) => s.id)

  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, full_name, major')
    .in('id', partnerIds)
  if (profilesError) throw profilesError

  let skills: SkillOption[] = []
  if (skillIds.length > 0) {
    const { data, error: skillsError } = await supabase
      .from('skills')
      .select('id, name')
      .in('id', skillIds)
    if (skillsError) throw skillsError
    skills = data ?? []
  }

  // reviews I wrote (as learner) and reviews written about me (as mentor)
  const { data: reviews, error: reviewsError } = await supabase
    .from('session_reviews')
    .select('session_id, reviewer_id, reviewee_id, rating, feedback, created_at')
    .in('session_id', sessionIds)
    .or(`reviewer_id.eq.${userId},reviewee_id.eq.${userId}`)
  if (reviewsError) throw reviewsError

  return sessions.map((session) => {
    const isMentor = session.mentor_id === userId
    const partnerId = isMentor ? session.learner_id : session.mentor_id
    return {
      ...session,
      myRole: isMentor ? 'mentor' : 'learner',
      partner: profiles?.find((p) => p.id === partnerId) ?? null,
      skillName: skills.find((s) => s.id === session.skill_id)?.name ?? null,
      learnerReview: findLearnerReview(reviews ?? [], session),
    }
  })
}

interface ReviewRow extends SessionReview {
  session_id: string
  reviewer_id: string
  reviewee_id: string
}

// the learner's review of the mentor; any older mentor-to-learner review is ignored
function findLearnerReview(reviews: ReviewRow[], session: SessionRow): SessionReview | null {
  const review = reviews.find(
    (r) =>
      r.session_id === session.id &&
      r.reviewer_id === session.learner_id &&
      r.reviewee_id === session.mentor_id,
  )
  return review
    ? { rating: review.rating, feedback: review.feedback, created_at: review.created_at }
    : null
}

export async function getPeers(userId: string): Promise<Peer[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, major')
    .neq('id', userId)
    .order('full_name')
  if (error) throw error
  return data ?? []
}

export async function getSkillOptions(): Promise<SkillOption[]> {
  const { data, error } = await supabase.from('skills').select('id, name').order('name')
  if (error) throw error
  return data ?? []
}

// Link the session to an accepted exchange request between the two users, if one exists
async function findAcceptedRequestId(userId: string, partnerId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('exchange_requests')
    .select('id')
    .eq('status', 'accepted')
    .or(
      `and(sender_id.eq.${userId},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${userId})`,
    )
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data?.id ?? null
}

export async function createSession(userId: string, input: NewSessionInput) {
  const requestId = await findAcceptedRequestId(userId, input.partnerId)
  const isMentor = input.myRole === 'mentor'

  const { error } = await supabase.from('sessions').insert({
    request_id: requestId,
    mentor_id: isMentor ? userId : input.partnerId,
    learner_id: isMentor ? input.partnerId : userId,
    skill_id: input.skillId,
    title: input.title,
    scheduled_at: input.scheduledAt,
    duration_minutes: input.durationMinutes,
    meeting_link: input.meetingLink || null,
    notes: input.notes || null,
  })
  if (error) throw error
}

export async function updateSessionStatus(sessionId: string, status: SessionStatus) {
  const { error } = await supabase.from('sessions').update({ status }).eq('id', sessionId)
  if (error) throw error
}

export async function submitReview(
  sessionId: string,
  reviewerId: string,
  revieweeId: string,
  rating: number,
  feedback: string,
) {
  const { error } = await supabase.from('session_reviews').insert({
    session_id: sessionId,
    reviewer_id: reviewerId,
    reviewee_id: revieweeId,
    rating,
    feedback: feedback || null,
  })
  if (error) throw error
}
