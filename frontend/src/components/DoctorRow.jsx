// components/DoctorRow.jsx
// One doctor: name, specialty, active/inactive, Toggle active and Delete buttons.
import PropTypes from 'prop-types'

export default function DoctorRow({ doctor, onToggleActive, onDelete }) {
  const isActive = doctor.active !== false

  return (
    <li>
      <strong>{doctor.name}</strong> — {doctor.specialty} —{' '}
      <span style={{ color: isActive ? 'green' : 'gray' }}>
        {isActive ? 'active' : 'inactive'}
      </span>{' '}
      <button onClick={() => onToggleActive(doctor)}>Toggle active</button>{' '}
      <button onClick={() => onDelete(doctor.id)}>Delete</button>
    </li>
  )
}

DoctorRow.propTypes = {
  doctor: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    specialty: PropTypes.string.isRequired,
    active: PropTypes.bool
  }).isRequired,
  onToggleActive: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
}
