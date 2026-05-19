const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const ordersRoutes = require('./routes/orders');
const reviewsRoutes = require('./routes/reviews');
const { createAdminIfNotExists } = require('./models/User'); // ДОБАВИТЬ

const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/reviews', reviewsRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Бэкенд работает!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`🚀 Сервер запущен на http://localhost:5000`);
  await createAdminIfNotExists(); // ДОБАВИТЬ - создает админа если его нет
});