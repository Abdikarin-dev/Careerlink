import { useEffect, useState } from 'react'
import { Avatar } from '../../components/Avatar'
import { EmptyState } from '../../components/EmptyState'
import { RatingStars } from '../../components/RatingStars'
import { SkeletonList } from '../../components/Loading'
import { getRatingSummary } from '../matching/matchingService'
import type { RatingSummary } from '../../types'
import { getReceivedReviews } from './reviewsService'
import type { ReceivedReview } from './reviewsService'

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export function ReviewsCard({ userId }: { userId: string }) {
  const [summary, setSummary] = useState<RatingSummary | null>(null)
  const [reviews, setReviews] = useState<ReceivedReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getRatingSummary(userId), getReceivedReviews(userId, 5)])
      .then(([ratingSummary, latest]) => {
        if (!active) return
        setSummary(ratingSummary)
        setReviews(latest)
      })
      .catch(() => {
        if (active) setError('Could not load your reviews.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [userId])

  const total = summary?.total_reviews ?? 0
  const average = summary?.average_rating ?? 0

  return (
    <section className="card card-flush reviews-card" aria-labelledby="reviews-heading">
      <div className="card-header">
        <h2 id="reviews-heading">Reviews</h2>
        {!loading && !error && total > 0 && (
          <span className="rating">
            <RatingStars rating={average} />
            <span>
              {average.toFixed(1)}{' '}
              <span className="rating-count">
                ({total} review{total === 1 ? '' : 's'})
              </span>
            </span>
          </span>
        )}
      </div>

      {loading ? (
        <SkeletonList count={2} label="Loading reviews..." />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : reviews.length === 0 ? (
        <EmptyState icon="star" title="No reviews yet" className="empty-state-compact">
          After you mentor someone, their rating and feedback show up here.
        </EmptyState>
      ) : (
        <ul className="row-list">
          {reviews.map((review) => (
            <li key={review.id} className="row review-row">
              <Avatar name={review.reviewer?.full_name} src={review.reviewer?.avatar_url} size="md" />
              <div className="row-main">
                <p className="row-title">{review.reviewer?.full_name ?? 'Unknown student'}</p>
                <span className="rating">
                  <RatingStars rating={review.rating} />
                </span>
                {review.feedback && <p className="review-text">{review.feedback}</p>}
                <p className="row-meta">{formatDate(review.created_at)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ReviewsCard
