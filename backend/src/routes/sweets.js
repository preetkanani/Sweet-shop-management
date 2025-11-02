const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { auth, adminAuth } = require('../middleware/auth');
const Sweet = require('../models/Sweet');

const router = express.Router();

// @route   POST /api/sweets
// @desc    Add a new sweet (Protected)
// @access  Protected
router.post('/', [
  auth,
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('category').isIn(['Chocolate', 'Candy', 'Gum', 'Lollipop', 'Marshmallow', 'Other'])
    .withMessage('Invalid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('description').optional().trim().isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, category, price, quantity = 0, description } = req.body;

    // Check if sweet with same name already exists
    const existingSweet = await Sweet.findOne({ name });
    if (existingSweet) {
      return res.status(400).json({ message: 'Sweet with this name already exists' });
    }

    const sweet = new Sweet({
      name,
      category,
      price,
      quantity,
      description
    });

    await sweet.save();

    res.status(201).json({
      message: 'Sweet added successfully',
      sweet
    });
  } catch (error) {
    console.error('Error adding sweet:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Sweet with this name already exists' });
    }
    res.status(500).json({ message: 'Server error while adding sweet' });
  }
});

// @route   GET /api/sweets
// @desc    Get all sweets (Protected)
// @access  Protected
router.get('/', auth, async (req, res) => {
  try {
    const sweets = await Sweet.find().sort({ createdAt: -1 });
    res.json({ sweets });
  } catch (error) {
    console.error('Error fetching sweets:', error);
    res.status(500).json({ message: 'Server error while fetching sweets' });
  }
});

// @route   GET /api/sweets/search
// @desc    Search sweets by name, category, or price range (Protected)
// @access  Protected
router.get('/search', [
  auth,
  query('name').optional().trim(),
  query('category').optional().trim(),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 })
], async (req, res) => {
  try {
    const { name, category, minPrice, maxPrice } = req.query;
    
    const query = {};
    
    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }
    
    if (category) {
      query.category = category;
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    const sweets = await Sweet.find(query).sort({ createdAt: -1 });
    res.json({ sweets, count: sweets.length });
  } catch (error) {
    console.error('Error searching sweets:', error);
    res.status(500).json({ message: 'Server error while searching sweets' });
  }
});

// @route   PUT /api/sweets/:id
// @desc    Update a sweet (Protected)
// @access  Protected
router.put('/:id', [
  auth,
  body('name').optional().trim().notEmpty(),
  body('category').optional().isIn(['Chocolate', 'Candy', 'Gum', 'Lollipop', 'Marshmallow', 'Other']),
  body('price').optional().isFloat({ min: 0 }),
  body('quantity').optional().isInt({ min: 0 }),
  body('description').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updates = req.body;

    const sweet = await Sweet.findById(id);
    if (!sweet) {
      return res.status(404).json({ message: 'Sweet not found' });
    }

    // Check if name is being updated and if it conflicts with existing sweet
    if (updates.name && updates.name !== sweet.name) {
      const existingSweet = await Sweet.findOne({ name: updates.name });
      if (existingSweet) {
        return res.status(400).json({ message: 'Sweet with this name already exists' });
      }
    }

    Object.assign(sweet, updates);
    await sweet.save();

    res.json({
      message: 'Sweet updated successfully',
      sweet
    });
  } catch (error) {
    console.error('Error updating sweet:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Sweet with this name already exists' });
    }
    res.status(500).json({ message: 'Server error while updating sweet' });
  }
});

// @route   DELETE /api/sweets/:id
// @desc    Delete a sweet (Admin only)
// @access  Protected (Admin)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const sweet = await Sweet.findByIdAndDelete(id);
    if (!sweet) {
      return res.status(404).json({ message: 'Sweet not found' });
    }

    res.json({ message: 'Sweet deleted successfully' });
  } catch (error) {
    console.error('Error deleting sweet:', error);
    res.status(500).json({ message: 'Server error while deleting sweet' });
  }
});

// @route   POST /api/sweets/:id/purchase
// @desc    Purchase a sweet, decreasing quantity (Protected)
// @access  Protected
router.post('/:id/purchase', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity = 1 } = req.body;

    if (quantity <= 0) {
      return res.status(400).json({ message: 'Purchase quantity must be greater than 0' });
    }

    const sweet = await Sweet.findById(id);
    if (!sweet) {
      return res.status(404).json({ message: 'Sweet not found' });
    }

    if (sweet.quantity < quantity) {
      return res.status(400).json({
        message: `Insufficient stock. Available: ${sweet.quantity}, Requested: ${quantity}`
      });
    }

    sweet.quantity -= quantity;
    await sweet.save();

    res.json({
      message: 'Purchase successful',
      sweet,
      purchasedQuantity: quantity
    });
  } catch (error) {
    console.error('Error processing purchase:', error);
    res.status(500).json({ message: 'Server error while processing purchase' });
  }
});

// @route   POST /api/sweets/:id/restock
// @desc    Restock a sweet, increasing quantity (Admin only)
// @access  Protected (Admin)
router.post('/:id/restock', [
  adminAuth,
  body('quantity').isInt({ min: 1 }).withMessage('Restock quantity must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { quantity } = req.body;

    const sweet = await Sweet.findById(id);
    if (!sweet) {
      return res.status(404).json({ message: 'Sweet not found' });
    }

    sweet.quantity += quantity;
    await sweet.save();

    res.json({
      message: 'Restock successful',
      sweet,
      restockedQuantity: quantity
    });
  } catch (error) {
    console.error('Error restocking:', error);
    res.status(500).json({ message: 'Server error while restocking' });
  }
});

module.exports = router;

