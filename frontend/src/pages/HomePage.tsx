import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const features = [
  {
    title: 'Share your skills',
    text: 'List what you can teach and what you want to learn on your profile.',
  },
  {
    title: 'Find the right peer',
    text: 'Our matching connects you with students whose skills fit yours.',
  },
  {
    title: 'Book sessions',
    text: 'Send requests, agree on a time and get notified before each session.',
  },
  {
    title: 'Rate and improve',
    text: 'Leave feedback after every session to help the community grow.',
  },
]

export default function HomePage() {
  const { user } = useAuth()

  return (
    <div className="home">
      <header className="home-header">
        <span className="brand">CareerLink</span>
        <nav className="home-nav">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <h1>Learn from students, teach what you know.</h1>
        <p>
          CareerLink is a peer-to-peer skill exchange for university students. Swap skills,
          find mentors and grow together.
        </p>
        <div className="hero-actions">
          <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
            {user ? 'Go to dashboard' : 'Get started'}
          </Link>
        </div>
      </section>

      <section className="features">
        {features.map((feature) => (
          <div key={feature.title} className="feature-card">
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </div>
        ))}
      </section>

      <footer className="home-footer">© {new Date().getFullYear()} CareerLink</footer>
    </div>
  )
}
