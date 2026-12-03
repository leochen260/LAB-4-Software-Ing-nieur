// components/Header.jsx
import { NavLink } from 'react-router-dom'

export default function Header() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <h1>People RAM</h1>
        <nav>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/doctors">Doctors</NavLink>
        </nav>
      </div>
    </header>
  )
}
