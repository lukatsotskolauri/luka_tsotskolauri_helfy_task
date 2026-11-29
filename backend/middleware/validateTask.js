const PRIORITIES = ['low', 'medium', 'high'];

function validateTask(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object' });
  }

  const { title, description, priority, completed } = body;

  if (typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required and must be a string' });
  }
  if (title.trim().length > 100) {
    return res.status(400).json({ error: 'Title must be at most 100 characters' });
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      return res.status(400).json({ error: 'Description must be a string' });
    }
    if (description.length > 500) {
      return res.status(400).json({ error: 'Description must be at most 500 characters' });
    }
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: 'Priority must be low, medium or high' });
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({ error: 'Completed must be a boolean' });
  }

  body.title = title.trim();
  if (req.method === 'POST' && priority === undefined) {
    body.priority = 'medium';
  }

  next();
}

function validateId(req, res, next) {
  // Regex instead of Number() so values like "1.5", "1e3" or " 2" are rejected.
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(400).json({ error: 'Task id must be a positive integer' });
  }
  next();
}

module.exports = { validateTask, validateId };
