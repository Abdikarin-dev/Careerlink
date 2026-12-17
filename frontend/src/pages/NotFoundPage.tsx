import { Link } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { Icon } from '../components/Icon'

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <Logo to="/" className="not-found-logo" />
      <h1>404</h1>
      <h2>Page not found</h2>
      <p>The page you are looking for doesn't exist or was moved.</p>
      <Link to="/" className="btn btn-primary">
        Back to home
        <Icon name="arrow-right" size={16} />
      </Link>
    </div>
  )
}
