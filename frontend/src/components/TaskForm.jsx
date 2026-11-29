import { useEffect, useState } from 'react'
import '../styles/TaskForm.css'

const PRIORITIES = ['low', 'medium', 'high']

function validate(title, description) {
  const errors = {}
  if (!title.trim()) {
    errors.title = 'Title is required'
  } else if (title.trim().length > 100) {
    errors.title = 'Title must be at most 100 characters'
  }
  if (description.length > 500) {
    errors.description = 'Description must be at most 500 characters'
  }
  return errors
}

function TaskForm({ task, onSubmit, onCancel }) {
  const [title, setTitle] = useState(task ? task.title : '')
  const [description, setDescription] = useState(task ? task.description : '')
  const [priority, setPriority] = useState(task ? task.priority : 'medium')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  async function handleSubmit(e) {
    e.preventDefault()

    const validationErrors = validate(title, description)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setIsSaving(true)
    setSubmitError(null)
    try {
      await onSubmit({ title: title.trim(), description, priority })
    } catch (err) {
      setSubmitError(err.message)
      setIsSaving(false)
    }
  }

  return (
    <div className="task-form-backdrop">
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <h2>{task ? 'Edit task' : 'New task'}</h2>

        <label className="task-form-field">
          <span>Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        </label>
        {errors.title && <p className="task-form-error">{errors.title}</p>}

        <label className="task-form-field">
          <span>Description</span>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        {errors.description && <p className="task-form-error">{errors.description}</p>}

        <div className="task-form-field">
          <span>Priority</span>
          <div className="task-form-priorities">
            {PRIORITIES.map((value) => (
              <button
                key={value}
                type="button"
                className={priority === value ? 'active' : ''}
                aria-pressed={priority === value}
                onClick={() => setPriority(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        {submitError && <p className="task-form-error">{submitError}</p>}

        <div className="task-form-actions">
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default TaskForm
