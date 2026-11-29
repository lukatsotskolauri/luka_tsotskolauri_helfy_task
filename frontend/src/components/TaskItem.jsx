import { useState } from 'react'
import ConfirmDialog from './ConfirmDialog.jsx'
import '../styles/TaskItem.css'

function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function TaskItem({ task, onToggle, onEdit, onDelete, onDialogChange }) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  function openConfirm() {
    setIsConfirmOpen(true)
    onDialogChange(true)
  }

  function closeConfirm() {
    setIsConfirmOpen(false)
    onDialogChange(false)
  }

  return (
    <article className={`task-item${task.completed ? ' completed' : ''}`}>
      <div className="task-item-header">
        <span className={`task-item-priority priority-${task.priority}`}>{task.priority}</span>
        <span className="task-item-date">{formatDate(task.createdAt)}</span>
      </div>

      <div className="task-item-body">
        <button
          className="task-item-check"
          aria-label={task.completed ? 'Mark as not completed' : 'Mark as completed'}
          onClick={() => onToggle(task.id)}
        >
          {task.completed && '✓'}
        </button>
        <h3 className="task-item-title">{task.title}</h3>
      </div>

      {task.description && <p className="task-item-description">{task.description}</p>}

      <div className="task-item-actions">
        <button className="task-item-icon" aria-label="Edit task" onClick={() => onEdit(task)}>
          ✎
        </button>
        <button
          className="task-item-icon"
          aria-label="Delete task"
          onClick={openConfirm}
        >
          🗑
        </button>
      </div>

      {isConfirmOpen && (
        <ConfirmDialog
          message={`Delete "${task.title}"? This can't be undone.`}
          onConfirm={() => {
            closeConfirm()
            onDelete(task.id)
          }}
          onCancel={closeConfirm}
        />
      )}
    </article>
  )
}

export default TaskItem
