const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.join(__dirname, '../database.json');

const readDB = () => {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { users: [] };
  }
};

const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

const findUserByLogin = (login) => {
  const db = readDB();
  return db.users.find(user => user.login === login);
};

const findUserById = (id) => {
  const db = readDB();
  return db.users.find(user => user.id === id);
};

const getAllUsers = () => {
  const db = readDB();
  return db.users.map(({ password, ...user }) => user); // возвращаем всех без паролей
};

const createUser = async (userData, role = 'user') => {
  const db = readDB();
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  
  const newUser = {
    id: Date.now().toString(),
    login: userData.login,
    password: hashedPassword,
    fio: userData.fio,
    phone: userData.phone,
    email: userData.email,
    role: role, // 'user' или 'admin'
    createdAt: new Date().toISOString()
  };
  
  db.users.push(newUser);
  writeDB(db);
  
  const { password, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};

// Функция для создания администратора при первом запуске
const createAdminIfNotExists = async () => {
  const existingAdmin = findUserByLogin('Admin26');
  if (!existingAdmin) {
    console.log('👑 Создаем администратора...');
    const hashedPassword = await bcrypt.hash('Demo20', 10);
    const db = readDB();
    
    const admin = {
      id: 'admin_' + Date.now(),
      login: 'Admin26',
      password: hashedPassword,
      fio: 'Администратор системы',
      phone: '+70000000000',
      email: 'admin@banketam.net',
      role: 'admin',
      createdAt: new Date().toISOString()
    };
    
    db.users.push(admin);
    writeDB(db);
    console.log('✅ Администратор создан: Admin26 / Demo20');
  }
};

module.exports = { 
  findUserByLogin, 
  findUserById, 
  createUser, 
  getAllUsers,
  createAdminIfNotExists 
};