const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/User');

// Регистрация
router.post('/register', async (req, res) => {
  try {
    const { login, password, fio, phone, email } = req.body;
    
    // Проверка существования пользователя
    const existingUser = User.findUserByLogin(login);
    if (existingUser) {
      return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
    }
    
    // Создание пользователя (обычный пользователь, не админ)
    const newUser = await User.createUser({ login, password, fio, phone, email }, 'user');
    
    // Создание JWT токена с ролью
    const token = jwt.sign({ userId: newUser.id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      message: 'Регистрация успешна',
      token,
      user: newUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Логин
router.post('/login', async (req, res) => {
  try {
    const { login, password } = req.body;
    
    // Поиск пользователя
    const user = User.findUserByLogin(login);
    if (!user) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }
    
    // Проверка пароля
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }
    
    // Создание токена с ролью
    const token = jwt.sign({ userId: user.id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    // Убираем пароль из ответа
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({
      message: 'Вход выполнен успешно',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получение данных пользователя (защищенный маршрут)
router.get('/me', (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Нет токена' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = User.findUserById(decoded.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(401).json({ error: 'Неверный токен' });
  }
});

// Получить всех пользователей (только для админа)
router.get('/users', (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Нет токена' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const currentUser = User.findUserById(decoded.userId);
    
    // Проверка, что пользователь - админ
    if (currentUser.role !== 'admin') {
      return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    const users = User.getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(401).json({ error: 'Неверный токен' });
  }
});

module.exports = router;