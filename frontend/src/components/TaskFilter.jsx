function TaskFilter({ filter, onChange }) {
  return (
    <div className="task-filter">
      {['all', 'pending', 'completed'].map((value) => (
        <button key={value} disabled={filter === value} onClick={() => onChange(value)}>
          {value}
        </button>
      ))}
    </div>
  )
}

export default TaskFilter
