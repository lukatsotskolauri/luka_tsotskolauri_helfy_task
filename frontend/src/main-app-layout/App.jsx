import { useEffect, useRef, useState } from 'react'
import TaskFilter from '../components/TaskFilter.jsx'
import TaskForm from '../components/TaskForm.jsx'
import TaskList from '../components/TaskList.jsx'
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
} from '../services/taskService.js'
import '../styles/App.css'

const EMPTY_MESSAGES = {
  all: 'No tasks yet',
  pending: 'No pending tasks',
  completed: 'No completed tasks',
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

const SORTERS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  priority: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  title: (a, b) => a.title.localeCompare(b.title),
}

function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingTask, setEditingTask] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  function loadTasks() {
    return getTasks()
      .then(setTasks)
      .catch(() => setError('Could not reach the server. Make sure the backend is running on port 4000.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadTasks()
  }, [])

  function handleRetry() {
    setLoading(true)
    setError(null)
    loadTasks()
  }

  function showToast(message, type = 'success') {
    clearTimeout(toastTimerRef.current)
    setToast({ message, type })
    toastTimerRef.current = setTimeout(() => setToast(null), 3000)
  }

  function openCreateForm() {
    setEditingTask(null)
    setIsFormOpen(true)
  }

  function openEditForm(task) {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  function closeForm() {
    setEditingTask(null)
    setIsFormOpen(false)
  }

  async function handleSubmit(data) {
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, data)
        setTasks((prev) => prev.map((task) => (task.id === updated.id ? updated : task)))
        showToast('Task updated')
      } else {
        const created = await createTask(data)
        setTasks((prev) => [...prev, created])
        showToast('Task created')
      }
      closeForm()
    } catch (err) {
      showToast(err.message, 'error')
      // rethrow so TaskForm knows it failed and stays open with the message
      throw err
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((task) => task.id !== id))
      showToast('Task deleted')
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  async function handleToggle(id) {
    try {
      const toggled = await toggleTask(id)
      setTasks((prev) => prev.map((task) => (task.id === id ? toggled : task)))
      showToast(toggled.completed ? 'Task completed' : 'Task marked as pending')
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  const pendingCount = tasks.filter((task) => !task.completed).length
  const highPriorityCount = tasks.filter((task) => task.priority === 'high').length
  const counts = {
    all: tasks.length,
    pending: pendingCount,
    completed: tasks.length - pendingCount,
  }

  const query = search.trim().toLowerCase()
  const visibleTasks = tasks
    .filter((task) => {
      if (filter === 'pending') return !task.completed
      if (filter === 'completed') return task.completed
      return true
    })
    .filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query),
    )
    .sort(SORTERS[sortBy])

  return (
    <div className="app">
      <header className="app-header">
        <h1>Task Manager</h1>
        <button className="primary-button" onClick={openCreateForm}>
          + New task
        </button>
      </header>

      <div className="stats">
        <div className="stat-card">
          <span className="stat-label total">Total</span>
          <span className="stat-value">{tasks.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label pending">Pending</span>
          <span className="stat-value">{pendingCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label completed">Completed</span>
          <span className="stat-value">{counts.completed}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label high">High priority</span>
          <span className="stat-value">{highPriorityCount}</span>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={handleRetry}>Retry</button>
        </div>
      )}

      <section className="board">
        <div className="controls">
          <TaskFilter filter={filter} counts={counts} onChange={setFilter} />
          <div className="controls-search">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              placeholder="Search tasks..."
              aria-label="Search tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="controls-sort"
            aria-label="Sort tasks"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="priority">Priority</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>

        {loading && (
          <div className="skeleton-list" aria-label="Loading tasks">
            {[1, 2, 3, 4].map((n) => (
              <div className="skeleton-card" key={n}>
                <div className="skeleton-line short" />
                <div className="skeleton-line medium" />
                <div className="skeleton-line" />
              </div>
            ))}
          </div>
        )}
        {!loading && !error && (
          <TaskList
            tasks={visibleTasks}
            emptyMessage={query ? 'No tasks match your search' : EMPTY_MESSAGES[filter]}
            paused={isFormOpen}
            onToggle={handleToggle}
            onEdit={openEditForm}
            onDelete={handleDelete}
          />
        )}
      </section>

      {isFormOpen && (
        <TaskForm task={editingTask} onSubmit={handleSubmit} onCancel={closeForm} />
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App
