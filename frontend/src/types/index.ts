// Shared app types, derived from the Database types in lib/supabase.ts.
// Do not redeclare table shapes here: change lib/supabase.ts and these follow.
import type {
  Database,
  ExchangeRequestStatus,
  ProficiencyLevel,
  SkillType,
} from '../lib/supabase'

type Tables = Database['public']['Tables']
type Functions = Database['public']['Functions']

export type { ProficiencyLevel, SkillType }

// Table rows
export type Profile = Tables['profiles']['Row']
export type Skill = Tables['skills']['Row']
export type UserSkill = Tables['user_skills']['Row']
export type ExchangeRequest = Tables['exchange_requests']['Row']
export type Message = Tables['messages']['Row']

// Inserts used when creating rows
export type ExchangeRequestInsert = Tables['exchange_requests']['Insert']
export type MessageInsert = Tables['messages']['Insert']

// Status of an exchange request: 'pending' | 'accepted' | 'declined' | 'cancelled'
export type RequestStatus = ExchangeRequestStatus

// One row returned by the get_skill_matches(target_user_id) RPC
export type SkillMatch = Functions['get_skill_matches']['Returns'][number]

// One row returned by the get_user_rating_summary(target_user_id) RPC
export type RatingSummary = Functions['get_user_rating_summary']['Returns'][number]

// Profile fields shown next to a request
export type ProfileSummary = Pick<Profile, 'id' | 'full_name' | 'username' | 'avatar_url' | 'major'>

// A request with the other people and skill names filled in
export interface ExchangeRequestWithDetails extends ExchangeRequest {
  sender: ProfileSummary | null
  receiver: ProfileSummary | null
  offeredSkillName: string | null
  requestedSkillName: string | null
}
