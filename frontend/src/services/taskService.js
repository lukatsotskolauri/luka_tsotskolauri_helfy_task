const API_URL = 'http://localhost:4000/api/tasks'

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || 'Request failed')
  }
  return data
}

export function getTasks() {
  return request(API_URL)
}

export function createTask(task) {
  return request(API_URL, { method: 'POST', body: JSON.stringify(task) })
}

export function updateTask(id, task) {
  return request(`${API_URL}/${id}`, { method: 'PUT', body: JSON.stringify(task) })
}

export function deleteTask(id) {
  return request(`${API_URL}/${id}`, { method: 'DELETE' })
}

export function toggleTask(id) {
  return request(`${API_URL}/${id}/toggle`, { method: 'PATCH' })
}
