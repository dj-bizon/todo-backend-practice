require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error('Укажите API_KEY в файле .env');
  process.exit(1);
}

app.use(cors({
  origin: ['http://127.0.0.1:5173', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'x-api-key']
}));
app.use(express.json({ limit: '16kb' }));

let tasks = [];
let nextId = 1;

// Проверка учебного API-ключа
function checkApiKey(req, res, next) {
  if (req.get('x-api-key') !== API_KEY) {
    return res.status(401).json({
      error: 'Неверный или отсутствующий API-ключ'
    });
  }
  next();
}
app.use('/api/tasks', checkApiKey);

// Получение списка задач
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

// Добавление задачи
app.post('/api/tasks', (req, res) => {
  const text = req.body?.text;
  if (typeof text !== 'string' || !text.trim() ||
      text.trim().length > 300) {
    return res.status(400).json({
      error: 'Введите текст задачи (до 300 символов)'
    });
  }
  const task = { id: nextId++, text: text.trim() };
  tasks.push(task);
  res.status(201).json(task);
});

// Редактирование задачи
app.put('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Некорректный ID' });
  }
  const task = tasks.find(item => item.id === id);
  if (!task) {
    return res.status(404).json({ error: 'Задача не найдена' });
  }
  const text = req.body?.text;
  if (typeof text !== 'string' || !text.trim() ||
      text.trim().length > 300) {
    return res.status(400).json({
      error: 'Введите текст задачи (до 300 символов)'
    });
  }
  task.text = text.trim();
  res.json(task);
});

// Удаление задачи
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Некорректный ID' });
  }
  const index = tasks.findIndex(item => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Задача не найдена' });
  }
  tasks.splice(index, 1);
  res.status(204).end();
});

// Обработка ошибок
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON' });
  }
  if (err.status === 413) {
    return res.status(413).json({ error: 'Запрос слишком большой' });
  }
  console.error(err);
  res.status(500).json({ error: 'Ошибка сервера' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Сервер запущен: http://127.0.0.1:${PORT}`);
});