import { useEffect, useState } from 'react';
import TaskInput from './TaskInput';
import TaskList from './TaskList';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001/api/tasks';
const API_KEY = import.meta.env.VITE_API_KEY;

async function request(path = '', options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
    },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Ошибка HTTP ${response.status}`);
  }
  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [taskText, setTaskText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    request('', { signal: controller.signal })
      .then(setTasks)
      .catch(err => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function handleAddTask(event) {
    event.preventDefault();
    const text = taskText.trim();
    if (!text) return;
    try {
      setError('');
      const task = await request('', {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      setTasks(prev => [...prev, task]);
      setTaskText('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTask(id) {
    try {
      setError('');
      await request(`/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(task => task.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateTask(id, text) {
    try {
      setError('');
      const updated = await request(`/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ text: text.trim() }),
      });
      setTasks(prev => prev.map(task => task.id === id ? updated : task));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  return (
    <main className="app">
      <h1>Список дел</h1>
      <TaskInput taskText={taskText} onTextChange={setTaskText} onAdd={handleAddTask} />
      {loading && <p>Загрузка задач...</p>}
      {error && <p role="alert" className="error-message">{error}</p>}
      <TaskList tasks={tasks} onDelete={handleDeleteTask} onUpdate={handleUpdateTask} />
    </main>
  );
}