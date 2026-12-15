import { supabase } from '../../lib/supabase'
import type { RatingSummary, Skill, SkillMatch } from '../../types'
import { getPendingRequestPeerIds } from '../requests/requestsService'

export type SkillOption = Pick<Skill, 'id' | 'name'>

export interface MatchedPeer extends SkillMatch {
  rating: RatingSummary | null
  // skills the peer offers that I want (I can request these)
  canLearn: SkillOption[]
  // skills I offer that the peer wants (I can offer these)
  canTeach: SkillOption[]
  hasPendingRequest: boolean
}

export async function getMatches(userId: string): Promise<SkillMatch[]> {
  const { data, error } = await supabase.rpc('get_skill_matches', { target_user_id: userId })
  if (error) throw error
  return [...(data ?? [])].sort(
    (a, b) => b.match_score - a.match_score || a.full_name.localeCompare(b.full_name),
  )
}

// Matching needs offered or wanted skills; lets pages tell "no skills yet" apart from "no matches"
export async function hasSkills(userId: string): Promise<boolean> {
  const { count, error } = await supabase
    .from('user_skills')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
  if (error) throw error
  return (count ?? 0) > 0
}

export async function getRatingSummary(userId: string): Promise<RatingSummary | null> {
  const { data, error } = await supabase.rpc('get_user_rating_summary', {
    target_user_id: userId,
  })
  if (error) throw error
  const row = data?.[0]
  if (!row) return null
  // numeric/bigint columns can arrive as strings, so normalise them
  return {
    ...row,
    average_rating: Number(row.average_rating),
    total_reviews: Number(row.total_reviews),
  }
}

// The match RPC returns skill names only; skills.name is unique, so look the ids up by name
async function getSkillsByName(names: string[]): Promise<SkillOption[]> {
  if (names.length === 0) return []
  const { data, error } = await supabase.from('skills').select('id, name').in('name', names)
  if (error) throw error
  return data ?? []
}

export async function getMatchedPeers(userId: string): Promise<MatchedPeer[]> {
  const matches = await getMatches(userId)
  if (matches.length === 0) return []

  const allNames = [
    ...new Set(matches.flatMap((m) => [...m.they_offer_you_want, ...m.they_want_you_offer])),
  ]

  const [ratings, skills, pendingPeerIds] = await Promise.all([
    Promise.all(matches.map((m) => getRatingSummary(m.peer_id))),
    getSkillsByName(allNames),
    getPendingRequestPeerIds(userId),
  ])

  const toOptions = (names: string[]) =>
    names
      .map((name) => skills.find((s) => s.name === name))
      .filter((s): s is SkillOption => Boolean(s))

  return matches.map((match, i) => ({
    ...match,
    rating: ratings[i],
    canLearn: toOptions(match.they_offer_you_want),
    canTeach: toOptions(match.they_want_you_offer),
    hasPendingRequest: pendingPeerIds.has(match.peer_id),
  }))
}
