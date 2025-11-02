import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import './Auth.css'

function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [superadminPassword, setSuperadminPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate superadmin password if registering as admin
    if (isAdmin && !superadminPassword) {
      toast.error('Superadmin password is required to register as admin')
      return
    }
    
    setLoading(true)

    const result = await register(username, email, password, isAdmin ? 'admin' : 'user', superadminPassword)
    setLoading(false)

    if (result.success) {
      toast.success('Registration successful!')
      navigate('/')
    } else {
      toast.error(result.message || 'Registration failed')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Register</h1>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Choose a username"
              minLength={3}
              maxLength={30}
            />
          </div>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Choose a password (min 6 characters)"
              minLength={6}
            />
          </div>
          <div className="input-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => {
                  setIsAdmin(e.target.checked)
                  if (!e.target.checked) {
                    setSuperadminPassword('')
                  }
                }}
              />
              <span>Register as Admin</span>
            </label>
            <small className="help-text">Check this if you want admin privileges (can delete and restock sweets)</small>
          </div>
          {isAdmin && (
            <div className="input-group">
              <label htmlFor="superadminPassword">Superadmin Password *</label>
              <input
                type="password"
                id="superadminPassword"
                value={superadminPassword}
                onChange={(e) => setSuperadminPassword(e.target.value)}
                required={isAdmin}
                placeholder="Enter superadmin password"
                autoComplete="off"
              />
              <small className="help-text">Required authorization to register as admin</small>
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  )
}

export default Register

