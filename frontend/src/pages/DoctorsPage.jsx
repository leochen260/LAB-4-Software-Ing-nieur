// pages/DoctorsPage.jsx
// Doctors list using the useDoctors custom hook and the DoctorRow component.
import useDoctors from '../hooks/useDoctors'
import DoctorRow from '../components/DoctorRow'

export default function DoctorsPage() {
  const { doctors, loading, error, reload, deleteDoctor, toggleActive } = useDoctors()

  return (
    <section>
      <div className="page-head">
        <h2>Doctors</h2>
        <button onClick={reload} disabled={loading}>Refresh</button>
      </div>

      {error && <p className="error">Error: {error}</p>}

      {loading ? (
        <p>Loading doctors...</p>
      ) : doctors.length === 0 ? (
        <p>No doctors.</p>
      ) : (
        <ul>
          {doctors.map((d) => (
            <DoctorRow
              key={d.id}
              doctor={d}
              onToggleActive={toggleActive}
              onDelete={deleteDoctor}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
