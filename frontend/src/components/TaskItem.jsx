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
          {task.completed && (
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>
        <h3 className="task-item-title">{task.title}</h3>
      </div>

      {task.description ? (
        <p className="task-item-description">{task.description}</p>
      ) : (
        <p className="task-item-description empty">No description</p>
      )}

      <div className="task-item-footer">
        <span className="task-item-status">{task.completed ? 'Completed' : 'Pending'}</span>
        <div className="task-item-actions">
          <button className="task-item-icon edit" aria-label="Edit task" onClick={() => onEdit(task)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
          <button className="task-item-icon delete" aria-label="Delete task" onClick={openConfirm}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
            </svg>
          </button>
        </div>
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
