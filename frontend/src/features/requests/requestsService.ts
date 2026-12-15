import { supabase } from '../../lib/supabase'
import type {
  ExchangeRequest,
  ExchangeRequestWithDetails,
  Message,
  ProfileSummary,
  RequestStatus,
  Skill,
} from '../../types'

// global.css only has session status colours, so request statuses reuse them
export const REQUEST_STATUS_CLASS: Record<RequestStatus, string> = {
  pending: 'status-scheduled',
  accepted: 'status-completed',
  declined: 'status-cancelled',
  cancelled: 'status-cancelled',
}

export interface NewRequestInput {
  receiverId: string
  offeredSkillId: string | null
  requestedSkillId: string | null
  message: string
}

export async function createExchangeRequest(
  senderId: string,
  input: NewRequestInput,
): Promise<ExchangeRequest> {
  const { data, error } = await supabase
    .from('exchange_requests')
    .insert({
      sender_id: senderId,
      receiver_id: input.receiverId,
      offered_skill_id: input.offeredSkillId,
      requested_skill_id: input.requestedSkillId,
      message: input.message || null,
    })
    .select()
    .single()
  if (error) throw error
  return data
}

// Ids of peers who already have a pending request with this user, in either direction
export async function getPendingRequestPeerIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('exchange_requests')
    .select('sender_id, receiver_id')
    .eq('status', 'pending')
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
  if (error) throw error
  return new Set(
    (data ?? []).map((r) => (r.sender_id === userId ? r.receiver_id : r.sender_id)),
  )
}

// Fill in sender/receiver profiles and skill names with separate lookups, like sessionsService
async function withDetails(requests: ExchangeRequest[]): Promise<ExchangeRequestWithDetails[]> {
  if (requests.length === 0) return []

  const profileIds = [...new Set(requests.flatMap((r) => [r.sender_id, r.receiver_id]))]
  const skillIds = [
    ...new Set(
      requests
        .flatMap((r) => [r.offered_skill_id, r.requested_skill_id])
        .filter((id): id is string => Boolean(id)),
    ),
  ]

  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, full_name, username, avatar_url, major')
    .in('id', profileIds)
  if (profilesError) throw profilesError

  let skills: Pick<Skill, 'id' | 'name'>[] = []
  if (skillIds.length > 0) {
    const { data, error: skillsError } = await supabase
      .from('skills')
      .select('id, name')
      .in('id', skillIds)
    if (skillsError) throw skillsError
    skills = data ?? []
  }

  const findProfile = (id: string): ProfileSummary | null =>
    profiles?.find((p) => p.id === id) ?? null
  const skillName = (id: string | null) => skills.find((s) => s.id === id)?.name ?? null

  return requests.map((request) => ({
    ...request,
    sender: findProfile(request.sender_id),
    receiver: findProfile(request.receiver_id),
    offeredSkillName: skillName(request.offered_skill_id),
    requestedSkillName: skillName(request.requested_skill_id),
  }))
}

export async function getIncoming(userId: string): Promise<ExchangeRequestWithDetails[]> {
  const { data, error } = await supabase
    .from('exchange_requests')
    .select('*')
    .eq('receiver_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return withDetails(data ?? [])
}

export async function getSent(userId: string): Promise<ExchangeRequestWithDetails[]> {
  const { data, error } = await supabase
    .from('exchange_requests')
    .select('*')
    .eq('sender_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return withDetails(data ?? [])
}

// Receivers accept or decline, senders cancel. The page only offers the right action to each side.
export async function updateRequestStatus(
  requestId: string,
  status: Exclude<RequestStatus, 'pending'>,
) {
  const { error } = await supabase
    .from('exchange_requests')
    .update({ status })
    .eq('id', requestId)
  if (error) throw error
}

export async function getMessages(requestId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('request_id', requestId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function sendMessage(
  requestId: string,
  senderId: string,
  content: string,
): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert({ request_id: requestId, sender_id: senderId, content })
    .select()
    .single()
  if (error) throw error
  return data
}
