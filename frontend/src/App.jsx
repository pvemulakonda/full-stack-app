import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:8000'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
]

function App() {
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    try {
      const res = await fetch(`${API_URL}/todos`)
      if (!res.ok) throw new Error('Failed to load todos')
      setTodos(await res.json())
    } catch (err) {
      setError(err.message)
    }
  }

  async function addTodo(e) {
    e.preventDefault()
    if (!title.trim()) return
    const res = await fetch(`${API_URL}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, completed: false }),
    })
    if (res.ok) {
      setTitle('')
      fetchTodos()
    }
  }

  async function toggleTodo(todo) {
    await fetch(`${API_URL}/todos/${todo.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !todo.completed }),
    })
    fetchTodos()
  }

  async function deleteTodo(id) {
    await fetch(`${API_URL}/todos/${id}`, { method: 'DELETE' })
    fetchTodos()
  }

  const visibleTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  const activeCount = todos.filter((t) => !t.completed).length

  return (
    <div className="shell">
      <header className="header">
        <span className="header-title">Todo List</span>
        <span className="header-count">{activeCount} left</span>
      </header>

      <div className="layout">
        <nav className="sidebar">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={f.key === filter ? 'nav-item active' : 'nav-item'}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </nav>

        <main className="content">
          {error && <p className="error">{error}</p>}
          <form onSubmit={addTodo}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
            />
            <button type="submit">Add</button>
          </form>
          <ul>
            {visibleTodos.map((todo) => (
              <li key={todo.id} className={todo.completed ? 'completed' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo)}
                  />
                  {todo.title}
                </label>
                <button onClick={() => deleteTodo(todo.id)}>Delete</button>
              </li>
            ))}
            {visibleTodos.length === 0 && (
              <li className="empty">Nothing to show here.</li>
            )}
          </ul>
        </main>
      </div>
    </div>
  )
}

export default App
