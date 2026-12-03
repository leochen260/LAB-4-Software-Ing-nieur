// components/DoctorRow.jsx
// One doctor: name, specialty, active/inactive, Toggle active and Delete buttons.
import PropTypes from 'prop-types'

export default function DoctorRow({ doctor, onToggleActive, onDelete }) {
  const isActive = doctor.active !== false

  return (
    <li>
      <div className="info">
        <strong>{doctor.name}</strong> <small>{doctor.specialty}</small>
        <div>
          <span className={isActive ? 'badge on' : 'badge off'}>
            {isActive ? 'active' : 'inactive'}
          </span>
        </div>
      </div>
      <button onClick={() => onToggleActive(doctor)}>
        {isActive ? 'Deactivate' : 'Activate'}
      </button>
      <button className="delete" onClick={() => onDelete(doctor.id)}>Delete</button>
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
