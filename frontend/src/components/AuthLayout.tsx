import type { ReactNode } from 'react'
import { Logo } from './Logo'
import { Icon } from './Icon'
import { Avatar } from './Avatar'

const BENEFITS = [
  'Get matched with students whose skills complement yours',
  'Send requests and chat before you meet',
  'Schedule sessions and build trust with ratings',
]

/** Split layout for login, register and password pages: form on the left, brand panel on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-page">
      <div className="auth-main">
        <Logo to="/" className="auth-logo" />
        <div className="auth-card">{children}</div>
        <p className="auth-footnote">© {new Date().getFullYear()} CareerLink</p>
      </div>

      <aside className="auth-aside">
        <div className="auth-aside-inner">
          <Logo className="auth-aside-logo" size={32} variant="light" />
          <h2>Learn from peers. Teach what you know.</h2>
          <p>A skill exchange built for university students.</p>

          <ul className="auth-benefits">
            {BENEFITS.map((benefit) => (
              <li key={benefit}>
                <span className="auth-benefit-icon">
                  <Icon name="check" size={14} strokeWidth={2.5} />
                </span>
                {benefit}
              </li>
            ))}
          </ul>

          {/* decorative preview of a match */}
          <div className="auth-preview" aria-hidden="true">
            <div className="auth-preview-row">
              <Avatar name="Amina Yusuf" size="md" />
              <div>
                <p className="auth-preview-name">Amina Yusuf</p>
                <p className="auth-preview-meta">Computer Science · Year 2</p>
              </div>
              <span className="auth-preview-score">92%</span>
            </div>
            <div className="auth-preview-chips">
              <span className="chip chip-learn">Python</span>
              <span className="auth-preview-swap">⇄</span>
              <span className="chip chip-teach">React</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default AuthLayout
