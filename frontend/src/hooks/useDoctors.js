// hooks/useDoctors.js
// Custom hook: loads the doctors from /api/doctors and exposes the actions.
// Doctors use a numeric `id` (not `_id`). A doctor without `active` is active.
import { useCallback, useEffect, useState } from 'react'

// GET /api/doctors
async function requestDoctors() {
  const res = await fetch('/api/doctors')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export default function useDoctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // First load when the component mounts
  useEffect(() => {
    let ignore = false
    requestDoctors()
      .then((data) => { if (!ignore) setDoctors(data) })
      .catch((e) => { if (!ignore) setError(e.message) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [])

  // Refresh button
  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setDoctors(await requestDoctors())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // DELETE /api/doctors/:id, then remove it from the list without reloading
  const deleteDoctor = useCallback(async (id) => {
    setError('')
    try {
      const res = await fetch(`/api/doctors/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setDoctors((prev) => prev.filter((d) => d.id !== id))
    } catch (e) {
      setError(`Delete failed: ${e.message}`)
    }
  }, [])

  // PUT /api/doctors/:id with { active }, then replace the doctor in the list
  const toggleActive = useCallback(async (doctor) => {
    setError('')
    try {
      const res = await fetch(`/api/doctors/${doctor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: doctor.active === false })
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const updated = await res.json()
      setDoctors((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
    } catch (e) {
      setError(`Update failed: ${e.message}`)
    }
  }, [])

  return { doctors, loading, error, reload, deleteDoctor, toggleActive }
}
