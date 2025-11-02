import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { toast } from 'react-toastify'
import SweetCard from '../components/SweetCard'
import AddSweetModal from '../components/AddSweetModal'
import EditSweetModal from '../components/EditSweetModal'
import './Dashboard.css'

function Dashboard() {
  const { isAdmin } = useAuth()
  const [sweets, setSweets] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingSweet, setEditingSweet] = useState(null)
  const [searchName, setSearchName] = useState('')
  const [searchCategory, setSearchCategory] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    fetchSweets()
  }, [])

  const fetchSweets = async () => {
    try {
      setLoading(true)
      const response = await api.get('/sweets')
      setSweets(response.data.sweets)
    } catch (error) {
      toast.error('Failed to fetch sweets')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    try {
      setLoading(true)
      const params = {}
      if (searchName) params.name = searchName
      if (searchCategory) params.category = searchCategory
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice

      const response = await api.get('/sweets/search', { params })
      setSweets(response.data.sweets)
    } catch (error) {
      toast.error('Search failed')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSearchName('')
    setSearchCategory('')
    setMinPrice('')
    setMaxPrice('')
    fetchSweets()
  }

  const handlePurchase = async (id, quantity = 1) => {
    try {
      const response = await api.post(`/sweets/${id}/purchase`, { quantity })
      toast.success('Purchase successful!')
      fetchSweets()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Purchase failed')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this sweet?')) {
      return
    }

    try {
      await api.delete(`/sweets/${id}`)
      toast.success('Sweet deleted successfully')
      fetchSweets()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed')
    }
  }

  const handleRestock = async (id, quantity) => {
    try {
      await api.post(`/sweets/${id}/restock`, { quantity })
      toast.success('Restock successful!')
      fetchSweets()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Restock failed')
    }
  }

  const handleAddSweet = async (sweetData) => {
    try {
      await api.post('/sweets', sweetData)
      toast.success('Sweet added successfully!')
      setShowAddModal(false)
      fetchSweets()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add sweet')
      throw error
    }
  }

  const handleUpdateSweet = async (id, sweetData) => {
    try {
      await api.put(`/sweets/${id}`, sweetData)
      toast.success('Sweet updated successfully!')
      setEditingSweet(null)
      fetchSweets()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update sweet')
      throw error
    }
  }

  const categories = ['Chocolate', 'Candy', 'Gum', 'Lollipop', 'Marshmallow', 'Other']

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Sweet Shop Dashboard</h1>
        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
          + Add New Sweet
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by name..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <select
          value={searchCategory}
          onChange={(e) => setSearchCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Min Price"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          min="0"
          step="0.01"
        />
        <input
          type="number"
          placeholder="Max Price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          min="0"
          step="0.01"
        />
        <button onClick={handleSearch} className="btn btn-primary">
          Search
        </button>
        <button onClick={handleReset} className="btn btn-secondary">
          Reset
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading sweets...</div>
      ) : sweets.length === 0 ? (
        <div className="no-sweets">No sweets found. Add some sweets to get started!</div>
      ) : (
        <div className="grid grid-3">
          {sweets.map(sweet => (
            <SweetCard
              key={sweet._id}
              sweet={sweet}
              onPurchase={handlePurchase}
              onDelete={isAdmin() ? handleDelete : null}
              onEdit={isAdmin() ? () => setEditingSweet(sweet) : null}
              onRestock={isAdmin() ? handleRestock : null}
              isAdmin={isAdmin()}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <AddSweetModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddSweet}
        />
      )}

      {editingSweet && (
        <EditSweetModal
          sweet={editingSweet}
          onClose={() => setEditingSweet(null)}
          onUpdate={handleUpdateSweet}
        />
      )}
    </div>
  )
}

export default Dashboard

