import { t } from '../i18n'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const TOKEN_KEY = 'family_budget_token'

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY)
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.message || t('err.session_expired'))
  }
  return data
}

export async function getSession() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  try {
    return await request('/auth/session')
  } catch {
    localStorage.removeItem(TOKEN_KEY)
    return null
  }
}

export async function login(identifier, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password })
  })
  localStorage.setItem(TOKEN_KEY, data.token)
  return { user: data.user, group: data.group, member: data.member }
}

export async function register(form) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(form)
  })
  localStorage.setItem(TOKEN_KEY, data.token)
  return { user: data.user, group: data.group, member: data.member }
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
}

export function resetDemoData() {
  localStorage.removeItem(TOKEN_KEY)
}

export async function getBudgetData() {
  return await request('/groups/budget')
}

export async function addMember(_groupId, data) {
  return await request('/groups/members', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export async function removeMember(_groupId, userId) {
  return await request(`/groups/members/${userId}`, {
    method: 'DELETE'
  })
}

export async function addTransaction(_groupId, _userId, data) {
  return await request('/transactions', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export async function updateTransaction(transactionId, data) {
  return await request(`/transactions/${transactionId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export async function deleteTransaction(transactionId) {
  return await request(`/transactions/${transactionId}`, {
    method: 'DELETE'
  })
}

export async function addAccount(_groupId, data) {
  return await request('/accounts', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export async function updateAccount(accountId, data) {
  return await request(`/accounts/${accountId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export async function setAccountArchived(accountId, archived) {
  return await request(`/accounts/${accountId}/archive`, {
    method: 'PATCH',
    body: JSON.stringify({ is_archived: Boolean(archived) })
  })
}

export async function addGoal(_groupId, _userId, data) {
  return await request('/goals', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export async function contributeToGoal(goalId, accountId, amount) {
  return await request(`/goals/${goalId}/contribute`, {
    method: 'POST',
    body: JSON.stringify({ account_id: accountId, amount })
  })
}

export async function deleteGoal(goalId) {
  return await request(`/goals/${goalId}`, {
    method: 'DELETE'
  })
}