const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Sweet = require('../models/Sweet');
const jwt = require('jsonwebtoken');

describe('Sweets API', () => {
  let authToken;
  let adminToken;
  let adminUser;
  let regularUser;

  beforeAll(async () => {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sweet-shop-test';
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Sweet.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Sweet.deleteMany({});

    // Create regular user
    regularUser = await User.create({
      username: 'regularuser',
      email: 'regular@example.com',
      password: 'password123',
      role: 'user'
    });

    // Create admin user
    adminUser = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });

    authToken = jwt.sign(
      { userId: regularUser._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    adminToken = jwt.sign(
      { userId: adminUser._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
  });

  describe('POST /api/sweets', () => {
    it('should add a new sweet with authentication', async () => {
      const res = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Chocolate Bar',
          category: 'Chocolate',
          price: 2.50,
          quantity: 10,
          description: 'Delicious chocolate bar'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('sweet');
      expect(res.body.sweet.name).toBe('Chocolate Bar');
      expect(res.body.sweet.price).toBe(2.50);
    });

    it('should not add sweet without authentication', async () => {
      const res = await request(app)
        .post('/api/sweets')
        .send({
          name: 'Chocolate Bar',
          category: 'Chocolate',
          price: 2.50
        });

      expect(res.statusCode).toBe(401);
    });

    it('should not add sweet with invalid category', async () => {
      const res = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Sweet',
          category: 'InvalidCategory',
          price: 2.50
        });

      expect(res.statusCode).toBe(400);
    });

    it('should not add sweet with negative price', async () => {
      const res = await request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Sweet',
          category: 'Chocolate',
          price: -5
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/sweets', () => {
    it('should get all sweets with authentication', async () => {
      await Sweet.create([
        { name: 'Sweet 1', category: 'Chocolate', price: 1.50, quantity: 5 },
        { name: 'Sweet 2', category: 'Candy', price: 2.00, quantity: 10 }
      ]);

      const res = await request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.sweets).toHaveLength(2);
    });

    it('should not get sweets without authentication', async () => {
      const res = await request(app)
        .get('/api/sweets');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/sweets/search', () => {
    beforeEach(async () => {
      await Sweet.create([
        { name: 'Chocolate Bar', category: 'Chocolate', price: 2.50, quantity: 10 },
        { name: 'Gummy Bears', category: 'Candy', price: 1.50, quantity: 20 },
        { name: 'Lollipop', category: 'Lollipop', price: 0.50, quantity: 30 }
      ]);
    });

    it('should search sweets by name', async () => {
      const res = await request(app)
        .get('/api/sweets/search?name=chocolate')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.sweets.length).toBeGreaterThan(0);
      expect(res.body.sweets[0].name).toContain('Chocolate');
    });

    it('should search sweets by category', async () => {
      const res = await request(app)
        .get('/api/sweets/search?category=Candy')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.sweets.every(s => s.category === 'Candy')).toBe(true);
    });

    it('should search sweets by price range', async () => {
      const res = await request(app)
        .get('/api/sweets/search?minPrice=1&maxPrice=2')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.sweets.every(s => s.price >= 1 && s.price <= 2)).toBe(true);
    });
  });

  describe('PUT /api/sweets/:id', () => {
    let sweet;

    beforeEach(async () => {
      sweet = await Sweet.create({
        name: 'Original Sweet',
        category: 'Chocolate',
        price: 2.50,
        quantity: 10
      });
    });

    it('should update a sweet with authentication', async () => {
      const res = await request(app)
        .put(`/api/sweets/${sweet._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Sweet',
          price: 3.00
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.sweet.name).toBe('Updated Sweet');
      expect(res.body.sweet.price).toBe(3.00);
    });

    it('should return 404 for non-existent sweet', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/sweets/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated' });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('DELETE /api/sweets/:id', () => {
    let sweet;

    beforeEach(async () => {
      sweet = await Sweet.create({
        name: 'Sweet to Delete',
        category: 'Chocolate',
        price: 2.50,
        quantity: 10
      });
    });

    it('should delete a sweet with admin authentication', async () => {
      const res = await request(app)
        .delete(`/api/sweets/${sweet._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toContain('deleted');

      const deleted = await Sweet.findById(sweet._id);
      expect(deleted).toBeNull();
    });

    it('should not delete sweet without admin role', async () => {
      const res = await request(app)
        .delete(`/api/sweets/${sweet._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('POST /api/sweets/:id/purchase', () => {
    let sweet;

    beforeEach(async () => {
      sweet = await Sweet.create({
        name: 'Purchasable Sweet',
        category: 'Chocolate',
        price: 2.50,
        quantity: 10
      });
    });

    it('should purchase a sweet and decrease quantity', async () => {
      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/purchase`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ quantity: 3 });

      expect(res.statusCode).toBe(200);
      expect(res.body.sweet.quantity).toBe(7);
    });

    it('should not purchase more than available', async () => {
      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/purchase`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ quantity: 15 });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain('Insufficient stock');
    });
  });

  describe('POST /api/sweets/:id/restock', () => {
    let sweet;

    beforeEach(async () => {
      sweet = await Sweet.create({
        name: 'Sweet to Restock',
        category: 'Chocolate',
        price: 2.50,
        quantity: 5
      });
    });

    it('should restock a sweet with admin authentication', async () => {
      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 10 });

      expect(res.statusCode).toBe(200);
      expect(res.body.sweet.quantity).toBe(15);
    });

    it('should not restock without admin role', async () => {
      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/restock`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ quantity: 10 });

      expect(res.statusCode).toBe(403);
    });
  });
});

