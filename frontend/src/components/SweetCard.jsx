import { useState } from 'react'
import './SweetCard.css'

function SweetCard({ sweet, onPurchase, onDelete, onEdit, onRestock, isAdmin }) {
  const [purchaseQty, setPurchaseQty] = useState(1)
  const [restockQty, setRestockQty] = useState(10)
  const [showRestock, setShowRestock] = useState(false)

  const handlePurchase = () => {
    if (purchaseQty > 0 && purchaseQty <= sweet.quantity) {
      onPurchase(sweet._id, parseInt(purchaseQty))
      setPurchaseQty(1)
    }
  }

  const handleRestock = () => {
    if (restockQty > 0) {
      onRestock(sweet._id, parseInt(restockQty))
      setShowRestock(false)
      setRestockQty(10)
    }
  }

  return (
    <div className="sweet-card">
      <h3>{sweet.name}</h3>
      <span className="category">{sweet.category}</span>
      {sweet.description && <p className="description">{sweet.description}</p>}
      <div className="price">${sweet.price.toFixed(2)}</div>
      <div className={`quantity ${sweet.quantity === 0 ? 'out-of-stock' : ''}`}>
        {sweet.quantity === 0 ? 'Out of Stock' : `In Stock: ${sweet.quantity}`}
      </div>

      {sweet.quantity > 0 && (
        <div className="purchase-section">
          <input
            type="number"
            min="1"
            max={sweet.quantity}
            value={purchaseQty}
            onChange={(e) => setPurchaseQty(Math.min(parseInt(e.target.value) || 1, sweet.quantity))}
            className="qty-input"
          />
          <button
            onClick={handlePurchase}
            className="btn btn-primary btn-small"
            disabled={purchaseQty <= 0 || purchaseQty > sweet.quantity}
          >
            Purchase
          </button>
        </div>
      )}

      {isAdmin && (
        <div className="admin-actions">
          <button onClick={() => onEdit(sweet)} className="btn btn-secondary btn-small">
            Edit
          </button>
          <button onClick={() => onDelete(sweet._id)} className="btn btn-danger btn-small">
            Delete
          </button>
          {!showRestock ? (
            <button onClick={() => setShowRestock(true)} className="btn btn-success btn-small">
              Restock
            </button>
          ) : (
            <div className="restock-section">
              <input
                type="number"
                min="1"
                value={restockQty}
                onChange={(e) => setRestockQty(parseInt(e.target.value) || 1)}
                className="qty-input"
              />
              <button onClick={handleRestock} className="btn btn-success btn-small">
                Confirm
              </button>
              <button onClick={() => setShowRestock(false)} className="btn btn-secondary btn-small">
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SweetCard

