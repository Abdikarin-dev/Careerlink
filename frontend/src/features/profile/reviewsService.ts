import { supabase } from '../../lib/supabase'

export interface ReceivedReview {
  id: string
  rating: number
  feedback: string | null
  created_at: string
  reviewer: { id: string; full_name: string; avatar_url: string | null } | null
}

// latest reviews written about the user, newest first
export async function getReceivedReviews(userId: string, limit = 5): Promise<ReceivedReview[]> {
  const { data: reviews, error } = await supabase
    .from('session_reviews')
    .select('id, reviewer_id, rating, feedback, created_at')
    .eq('reviewee_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  if (!reviews || reviews.length === 0) return []

  const reviewerIds = [...new Set(reviews.map((r) => r.reviewer_id))]
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url')
    .in('id', reviewerIds)
  if (profilesError) throw profilesError

  return reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    feedback: review.feedback,
    created_at: review.created_at,
    reviewer: profiles?.find((p) => p.id === review.reviewer_id) ?? null,
  }))
}
