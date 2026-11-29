function TaskForm({ task, onSubmit, onCancel }) {
  return (
    <div className="task-form">
      <p>{task ? `Editing: ${task.title}` : 'New task'} (form coming soon)</p>
      <button onClick={() => onSubmit({ title: 'Placeholder task' })}>Save</button>
      <button onClick={onCancel}>Cancel</button>
    </div>
  )
}

export default TaskForm
