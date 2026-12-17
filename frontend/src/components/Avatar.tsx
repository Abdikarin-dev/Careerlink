export interface AvatarProps {
  name?: string | null
  src?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const TONE_COUNT = 8

function getInitials(name: string) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
  return initials || '?'
}

// Same name always gets the same colour
function getTone(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % TONE_COUNT
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const label = name?.trim() || 'Unknown user'
  const classes = ['avatar', `avatar-${size}`, `avatar-tone-${getTone(label)}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} title={label}>
      {src ? <img src={src} alt="" /> : <span aria-hidden="true">{getInitials(label)}</span>}
      <span className="sr-only">{label}</span>
    </span>
  )
}

export default Avatar
