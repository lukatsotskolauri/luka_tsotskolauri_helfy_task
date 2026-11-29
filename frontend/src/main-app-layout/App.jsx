import { useEffect, useState } from 'react'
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

function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editingTask, setEditingTask] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)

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

  async function handleCreate(data) {
    try {
      const created = await createTask(data)
      setTasks((prev) => [...prev, created])
      closeForm()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleUpdate(id, data) {
    try {
      const updated = await updateTask(id, data)
      setTasks((prev) => prev.map((task) => (task.id === id ? updated : task)))
      closeForm()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((task) => task.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleToggle(id) {
    try {
      const toggled = await toggleTask(id)
      setTasks((prev) => prev.map((task) => (task.id === id ? toggled : task)))
    } catch (err) {
      setError(err.message)
    }
  }

  function handleSubmit(data) {
    return editingTask ? handleUpdate(editingTask.id, data) : handleCreate(data)
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'pending') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  return (
    <div className="app">
      <header className="app-header">
        <h1>Task Manager</h1>
        <button onClick={openCreateForm}>+ New task</button>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={handleRetry}>Retry</button>
        </div>
      )}

      <TaskFilter filter={filter} onChange={setFilter} />

      {loading ? (
        <p className="loading">Loading tasks...</p>
      ) : (
        <TaskList
          tasks={filteredTasks}
          filter={filter}
          paused={isFormOpen}
          onToggle={handleToggle}
          onEdit={openEditForm}
          onDelete={handleDelete}
        />
      )}

      {isFormOpen && (
        <TaskForm task={editingTask} onSubmit={handleSubmit} onCancel={closeForm} />
      )}
    </div>
  )
}

export default App
