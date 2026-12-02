import { useEffect, useState } from 'react'

export default function HomePage() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api')
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch(() => setMessage('Backend not reachable'))
  }, [])

  return (
    <div>
      <h2>Home</h2>
      <p>{message}</p>
    </div>
  )
}
