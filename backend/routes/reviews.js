const router = require('express').Router();
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const reviewsPath = path.join(__dirname, '../reviews.json');
const ordersPath = path.join(__dirname, '../orders.json');

const readReviews = () => {
  try {
    const data = fs.readFileSync(reviewsPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { reviews: [] };
  }
};

const writeReviews = (data) => {
  fs.writeFileSync(reviewsPath, JSON.stringify(data, null, 2));
};

const readOrders = () => {
  try {
    const data = fs.readFileSync(ordersPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { orders: [] };
  }
};

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Нет токена' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Неверный токен' });
  }
};

// Получить отзывы пользователя
router.get('/', authMiddleware, (req, res) => {
  const db = readReviews();
  const userReviews = db.reviews.filter(review => review.userId === req.userId);
  res.json(userReviews);
});

// Создать отзыв (привязанный к заявке)
router.post('/', authMiddleware, (req, res) => {
  const { text, rating, orderId } = req.body;
  
  // Проверяем, существует ли заявка и завершена ли она
  const orders = readOrders();
  const order = orders.orders.find(o => o.id === orderId);
  
  if (!order) {
    return res.status(404).json({ error: 'Заявка не найдена' });
  }
  
  if (order.userId !== req.userId) {
    return res.status(403).json({ error: 'Это не ваша заявка' });
  }
  
  if (order.status !== 'completed') {
    return res.status(400).json({ error: 'Отзыв можно оставить только к завершенному банкету' });
  }
  
  // Проверяем, нет ли уже отзыва к этой заявке
  const db = readReviews();
  const existingReview = db.reviews.find(r => r.orderId === orderId);
  if (existingReview) {
    return res.status(400).json({ error: 'Отзыв к этой заявке уже оставлен' });
  }
  
  const newReview = {
    id: Date.now().toString(),
    userId: req.userId,
    orderId: orderId,
    text,
    rating,
    createdAt: new Date().toISOString()
  };
  
  db.reviews.push(newReview);
  writeReviews(db);
  
  res.status(201).json({ message: 'Отзыв добавлен', review: newReview });
});

module.exports = router;