import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function HomePage() {
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/api')
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch(() => setError(true))
  }, [])

  return (
    <div>
      <h2>Home</h2>
      <div className="card">
        <p>Manage RAM categories and the list of doctors.</p>
        {error ? (
          <p className="error">Backend not reachable. Check that the server is running on port 3000.</p>
        ) : (
          <p className="muted">{message}</p>
        )}
        <Link to="/categories" className="button primary">Categories</Link>{' '}
        <Link to="/doctors" className="button">Doctors</Link>
      </div>
    </div>
  )
}
