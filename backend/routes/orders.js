const router = require('express').Router();
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const ordersPath = path.join(__dirname, '../orders.json');
const usersPath = path.join(__dirname, '../database.json');

const readOrders = () => {
  try {
    const data = fs.readFileSync(ordersPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { orders: [] };
  }
};

const writeOrders = (data) => {
  fs.writeFileSync(ordersPath, JSON.stringify(data, null, 2));
};

const readUsers = () => {
  try {
    const data = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { users: [] };
  }
};

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Нет токена' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const users = readUsers();
    const user = users.users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }
    req.userId = decoded.userId;
    req.userRole = user.role || 'user';
    next();
  } catch (error) {
    res.status(401).json({ error: 'Неверный токен' });
  }
};

// Получить заявки (для админа - все, для пользователя - свои)
router.get('/', authMiddleware, (req, res) => {
  const db = readOrders();
  const users = readUsers();
  
  console.log('Запрос заявок от:', req.userId, 'Роль:', req.userRole); // Для отладки
  
  if (req.userRole === 'admin') {
    // Для админа - все заявки с информацией о пользователях
    const ordersWithUsers = db.orders.map(order => {
      const user = users.users.find(u => u.id === order.userId);
      return {
        ...order,
        userLogin: user?.login || 'Неизвестный',
        userFio: user?.fio || 'Неизвестный'
      };
    });
    res.json(ordersWithUsers);
  } else {
    // Для обычного пользователя - только свои
    const userOrders = db.orders.filter(order => order.userId === req.userId);
    res.json(userOrders);
  }
});

// Создать заявку
router.post('/', authMiddleware, (req, res) => {
  const { room, date, payment } = req.body;
  const db = readOrders();
  
  const newOrder = {
    id: Date.now().toString(),
    userId: req.userId,
    room,
    date,
    payment,
    status: 'new', // new, assigned, completed
    createdAt: new Date().toISOString()
  };
  
  db.orders.push(newOrder);
  writeOrders(db);
  
  res.status(201).json({ message: 'Заявка создана', order: newOrder });
});

// Обновить статус заявки (только для админа)
router.put('/:id/status', authMiddleware, (req, res) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ error: 'Доступ запрещен' });
  }
  
  const { status } = req.body;
  const { id } = req.params;
  const db = readOrders();
  
  const orderIndex = db.orders.findIndex(order => order.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Заявка не найдена' });
  }
  
  db.orders[orderIndex].status = status;
  writeOrders(db);
  
  res.json({ message: 'Статус обновлен', order: db.orders[orderIndex] });
});

module.exports = router;