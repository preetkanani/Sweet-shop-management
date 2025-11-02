import { useAuth } from '../context/AuthContext'
import './Navbar.css'

function Navbar() {
  const { user, logout, isAdmin } = useAuth()

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>🍬 Sweet Shop</h1>
        </div>
        <div className="navbar-menu">
          <span className="navbar-user">
            Welcome, {user?.username}
            {isAdmin() && <span className="admin-badge">Admin</span>}
          </span>
          <button onClick={logout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

