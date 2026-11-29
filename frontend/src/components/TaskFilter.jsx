import '../styles/TaskFilter.css'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
]

function TaskFilter({ filter, counts, onChange }) {
  return (
    <div className="task-filter">
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          className={filter === value ? 'active' : ''}
          aria-pressed={filter === value}
          onClick={() => onChange(value)}
        >
          {label}
          <span className="task-filter-count">{counts[value]}</span>
        </button>
      ))}
    </div>
  )
}

export default TaskFilter
