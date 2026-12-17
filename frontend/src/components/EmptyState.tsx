import type { ReactNode } from 'react'
import { Icon } from './Icon'
import type { IconName } from './Icon'

export interface EmptyStateProps {
  icon?: IconName
  title: string
  children?: ReactNode
  /** Optional button or link shown under the text */
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon = 'sparkles', title, children, action, className }: EmptyStateProps) {
  return (
    <div className={['empty-state', className].filter(Boolean).join(' ')}>
      <span className="empty-state-icon">
        <Icon name={icon} size={22} />
      </span>
      <p className="empty-state-title">{title}</p>
      {children && <div className="empty-state-text">{children}</div>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  )
}

export default EmptyState
