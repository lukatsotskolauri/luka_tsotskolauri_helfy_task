import '../styles/TaskItem.css'

function TaskItem({ task, onToggle, onEdit, onDelete }) {
  return (
    <article className={`task-item priority-${task.priority}${task.completed ? ' completed' : ''}`}>
      <div className="task-item-header">
        <span className="task-item-priority">{task.priority}</span>
        <span className="task-item-date">{new Date(task.createdAt).toLocaleDateString()}</span>
      </div>

      <h3 className="task-item-title">{task.title}</h3>
      {task.description && <p className="task-item-description">{task.description}</p>}

      <div className="task-item-actions">
        <button onClick={() => onToggle(task.id)}>
          {task.completed ? 'Undo' : 'Complete'}
        </button>
        <button onClick={() => onEdit(task)}>
          Edit
        </button>
        <button onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </article>
  )
}

export default TaskItem
