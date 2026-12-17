import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Logo } from '../components/Logo'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { Avatar } from '../components/Avatar'

const steps = [
  {
    title: 'Add your skills',
    text: 'List what you can teach and what you want to learn, with your level for each.',
  },
  {
    title: 'Get matched',
    text: 'We rank students whose skills complement yours, two-way swaps first.',
  },
  {
    title: 'Meet and learn',
    text: 'Send a request, chat, schedule a session and rate it afterwards.',
  },
]

const features: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'sparkles',
    title: 'Skill profiles',
    text: 'Offered and wanted skills with proficiency levels, all in one place.',
  },
  {
    icon: 'users',
    title: 'Smart matching',
    text: 'A match score that rewards two-way swaps, so both sides learn something.',
  },
  {
    icon: 'inbox',
    title: 'Requests and messages',
    text: 'Send exchange requests, accept or decline, and talk it through in a thread.',
  },
  {
    icon: 'calendar',
    title: 'Session scheduling',
    text: 'Pick a time, add a meeting link and keep upcoming sessions in view.',
  },
  {
    icon: 'star',
    title: 'Ratings and feedback',
    text: 'Rate every completed session and build a reputation peers can trust.',
  },
  {
    icon: 'bell',
    title: 'Notifications',
    text: 'Know the moment a request arrives, gets accepted or a session changes.',
  },
]

const stats = [
  { value: '24+', label: 'skills in the catalog' },
  { value: '7', label: 'skill categories' },
  { value: '3', label: 'steps to your first session' },
  { value: '5★', label: 'ratings after every session' },
]

function ProductPreview() {
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview-window">
        <div className="preview-titlebar">
          <span />
          <span />
          <span />
        </div>
        <div className="preview-body">
          <div className="preview-sidebar">
            <Logo size={20} showWordmark={false} />
            <i className="is-active" />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="preview-main">
            <p className="preview-heading">Welcome back, Sam</p>
            <div className="preview-stats">
              <div>
                <b>12</b>
                <small>Matches</small>
              </div>
              <div>
                <b>3</b>
                <small>Requests</small>
              </div>
              <div>
                <b>2</b>
                <small>Sessions</small>
              </div>
            </div>
            <div className="preview-card">
              <Avatar name="Amina Yusuf" size="sm" />
              <div className="preview-card-text">
                <b>Amina Yusuf</b>
                <span className="preview-chips">
                  <span className="chip chip-learn">Python</span>
                  <span className="chip chip-teach">React</span>
                </span>
              </div>
              <span className="preview-score">92%</span>
            </div>
            <div className="preview-card">
              <Avatar name="Leo Martins" size="sm" />
              <div className="preview-card-text">
                <b>Leo Martins</b>
                <span className="preview-chips">
                  <span className="chip chip-learn">Figma</span>
                  <span className="chip chip-teach">SQL</span>
                </span>
              </div>
              <span className="badge badge-success">Accepted</span>
            </div>
          </div>
        </div>
      </div>
      <div className="preview-float">
        <span className="icon-circle tone-green">
          <Icon name="check" size={16} />
        </span>
        <div>
          <b>Session booked</b>
          <small>Thu · 14:00 · 1 hour</small>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const primaryTo = user ? '/dashboard' : '/register'
  const primaryLabel = user ? 'Go to dashboard' : 'Get started'

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <Logo to="/" />
          <nav className="landing-nav-links" aria-label="Sections">
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
          </nav>
          <div className="landing-nav-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero landing-container">
          <div className="landing-hero-copy">
            <span className="eyebrow-pill">
              <Icon name="sparkles" size={14} />
              Peer-to-peer learning for students
            </span>
            <h1>
              Learn from students, <span className="text-gradient">teach what you know.</span>
            </h1>
            <p>
              CareerLink is a skill exchange for university students. Swap skills, find mentors
              among your peers and grow together.
            </p>
            <div className="hero-actions">
              <Link to={primaryTo} className="btn btn-primary btn-lg">
                {primaryLabel}
                <Icon name="arrow-right" size={17} />
              </Link>
              <a href="#how-it-works" className="btn btn-secondary btn-lg">
                See how it works
              </a>
            </div>
            <p className="hero-note">
              <Icon name="check" size={15} />
              Built for university students, by university students
            </p>
          </div>
          <ProductPreview />
        </section>

        <section id="how-it-works" className="landing-section landing-container">
          <div className="section-intro">
            <span className="eyebrow">How it works</span>
            <h2>From sign-up to your first session in three steps</h2>
          </div>
          <ol className="steps">
            {steps.map((step, index) => (
              <li key={step.title} className="step">
                <span className="step-number">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="landing-section landing-container">
          <div className="section-intro">
            <span className="eyebrow">Features</span>
            <h2>Everything you need to swap skills</h2>
            <p>One place to find the right peer, agree on a time and keep track of what you learn.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <div key={feature.title} className="feature-card">
                <span className="icon-circle tone-indigo">
                  <Icon name={feature.icon} size={20} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-container">
          <dl className="stats-strip">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="landing-container">
          <div className="cta-band">
            <div>
              <h2>Ready to swap skills?</h2>
              <p>Create your profile in a minute and see who you match with.</p>
            </div>
            <Link to={primaryTo} className="btn btn-lg cta-band-button">
              {primaryLabel}
              <Icon name="arrow-right" size={17} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-footer-brand">
            <Logo to="/" />
            <p>A peer-to-peer skill exchange and mentorship platform for university students.</p>
          </div>
          <nav className="landing-footer-links" aria-label="Footer">
            <div>
              <h4>Product</h4>
              <a href="#how-it-works">How it works</a>
              <a href="#features">Features</a>
            </div>
            <div>
              <h4>Account</h4>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </div>
          </nav>
        </div>
        <div className="landing-container landing-footer-bottom">
          <span>© {new Date().getFullYear()} CareerLink</span>
          <span>A university software engineering project</span>
        </div>
      </footer>
    </div>
  )
}
