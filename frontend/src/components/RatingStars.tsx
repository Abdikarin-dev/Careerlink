import { Icon } from './Icon'

export interface RatingStarsProps {
  /** 1–5; decimals are rounded to the nearest star */
  rating: number
  size?: number
}

// read-only star row, reusing the .rating-stars styles from the matching cards
export function RatingStars({ rating, size = 14 }: RatingStarsProps) {
  const filled = Math.round(rating)
  return (
    <span className="rating-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Icon key={value} name="star" size={size} className={value <= filled ? 'is-filled' : undefined} />
      ))}
    </span>
  )
}

export default RatingStars
