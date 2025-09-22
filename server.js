// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 정적 파일 제공
app.use(express.static('public'));

// 여기부터 TODO
const fs = require('fs');
const FILE = './todos.json';

// 데이터 불러오기
function loadTodos() {
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE, 'utf-8'));
}

// 데이터 저장하기
function saveTodos(todos) {
  fs.writeFileSync(FILE, JSON.stringify(todos, null, 2));
}

// 전체 목록 조회
app.get('/todos', (req, res) => {
  const todos = loadTodos();
  res.json(todos);
});

// 할 일 추가
app.post('/todos', (req, res) => {
  const todos = loadTodos();
  const { task, deadline } = req.body;
  const newTodo = {
    id: Date.now(),
    task,
    deadline,
    completed: false
  };
  todos.push(newTodo);
  saveTodos(todos);
  res.json(newTodo);
});

// 할 일 수정 (내용/마감기한)
app.put('/todos/:id', (req, res) => {
  let todos = loadTodos();
  const idx = todos.findIndex(t => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not Found' });

  todos[idx] = { ...todos[idx], ...req.body };
  saveTodos(todos);
  res.json(todos[idx]);
});

// 완료 체크 토글
app.patch('/todos/:id/toggle', (req, res) => {
  let todos = loadTodos();
  const idx = todos.findIndex(t => t.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not Found' });

  todos[idx].completed = !todos[idx].completed;
  saveTodos(todos);
  res.json(todos[idx]);
});

// 할 일 삭제
app.delete('/todos/:id', (req, res) => {
  let todos = loadTodos();
  todos = todos.filter(t => t.id !== parseInt(req.params.id));
  saveTodos(todos);
  res.json({ success: true });
});

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server Error' });
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`✅ Server running: http://localhost:${PORT}`);
});


