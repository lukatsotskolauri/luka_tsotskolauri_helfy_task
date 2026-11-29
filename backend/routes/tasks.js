const express = require('express');
const { validateTask, validateId } = require('../middleware/validateTask');

const router = express.Router();

// in-memory storage, resets every time the server restarts
let tasks = [
  {
    id: 1,
    title: 'Set up project repository',
    description: 'Initialize git, add .gitignore and README.',
    completed: true,
    createdAt: new Date('2026-11-25T09:00:00Z'),
    priority: 'medium',
  },
  {
    id: 2,
    title: 'Prepare sprint demo',
    description: 'Slides and a short live walkthrough of the new features.',
    completed: false,
    createdAt: new Date('2026-11-26T14:30:00Z'),
    priority: 'high',
  },
  {
    id: 3,
    title: 'Renew gym membership',
    description: '',
    completed: false,
    createdAt: new Date('2026-11-27T18:15:00Z'),
    priority: 'low',
  },
  {
    id: 4,
    title: 'Fix login page bug',
    description: 'Error message does not show when the password is wrong.',
    completed: false,
    createdAt: new Date('2026-11-28T10:45:00Z'),
    priority: 'high',
  },
];
let nextId = 5;

function findTask(id) {
  return tasks.find((task) => task.id === Number(id));
}

router.get('/', (req, res) => {
  res.status(200).json(tasks);
});

router.post('/', validateTask, (req, res) => {
  const { title, description = '', priority } = req.body;

  const task = {
    id: nextId++,
    title,
    description,
    completed: false,
    createdAt: new Date(),
    priority,
  };

  tasks.push(task);
  res.status(201).json(task);
});

router.put('/:id', validateId, validateTask, (req, res) => {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  // fields are picked one by one so id and createdAt can never be overwritten
  const { title, description, priority, completed } = req.body;

  task.title = title;
  if (description !== undefined) task.description = description;
  if (priority !== undefined) task.priority = priority;
  if (completed !== undefined) task.completed = completed;

  res.status(200).json(task);
});

router.delete('/:id', validateId, (req, res) => {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks = tasks.filter((t) => t.id !== task.id);
  res.status(200).json({ message: 'Task deleted', task });
});

router.patch('/:id/toggle', validateId, (req, res) => {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  task.completed = !task.completed;
  res.status(200).json(task);
});

module.exports = router;
