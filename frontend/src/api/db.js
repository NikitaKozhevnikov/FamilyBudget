import { createSeedData } from './seed'

const DB_KEY = 'family_budget_db_v2'
const SESSION_KEY = 'family_budget_session_v2'
const OLD_KEYS = [
  'family_budget_db',
  'family_budget_session',
  'family_budget_simple_db',
  'family_budget_simple_session'
]

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function money(value) {
  return `${round2(value).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₽`
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function todayISO() {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function nowLocal() {
  const date = new Date()
  return `${todayISO()}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function nextId(list, key) {
  return list.reduce((max, item) => Math.max(max, Number(item[key]) || 0), 0) + 1
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function readDb() {
  const raw = localStorage.getItem(DB_KEY)
  if (raw) {
    try {
      const db = JSON.parse(raw)
      const valid =
        db &&
        Array.isArray(db.users) &&
        Array.isArray(db.groups) &&
        Array.isArray(db.members) &&
        Array.isArray(db.accounts) &&
        Array.isArray(db.categories) &&
        Array.isArray(db.types) &&
        Array.isArray(db.currencies) &&
        Array.isArray(db.transactions) &&
        Array.isArray(db.goals) &&
        Array.isArray(db.contributions)
      if (valid) {
        return db
      }
    } catch {
      localStorage.removeItem(DB_KEY)
    }
  }
  const seed = createSeedData()
  writeDb(seed)
  return seed
}

function writeDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

function saveSession(userId, groupId) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ user_id: userId, group_id: groupId }))
}

function resolveSession(db) {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) {
    return null
  }
  try {
    const saved = JSON.parse(raw)
    const user = db.users.find((item) => item.user_id === saved.user_id && item.is_active)
    const group = db.groups.find((item) => item.group_id === saved.group_id)
    const member = db.members.find(
      (item) => item.group_id === saved.group_id && item.user_id === saved.user_id
    )
    if (!user || !group || !member) {
      return null
    }
    return { user, group, member }
  } catch {
    return null
  }
}

function requireSession(db) {
  const current = resolveSession(db)
  if (!current) {
    throw new Error('Сессия истекла, войдите снова')
  }
  return current
}

function publicUser(user) {
  return {
    user_id: user.user_id,
    login: user.login,
    email: user.email,
    user_name: user.user_name
  }
}

function publicGroup(group) {
  return {
    group_id: group.group_id,
    group_name: group.group_name,
    description: group.description,
    date_of_creation: group.date_of_creation,
    currency_id: group.currency_id
  }
}

function publicMember(member) {
  return {
    group_member_id: member.group_member_id,
    group_id: member.group_id,
    user_id: member.user_id,
    is_owner: member.is_owner,
    date_of_joining: member.date_of_joining
  }
}

function sessionResponse(current) {
  return {
    user: publicUser(current.user),
    group: publicGroup(current.group),
    member: publicMember(current.member)
  }
}

function accountBalance(db, account) {
  let balance = Number(account.initial_balance)
  db.transactions.forEach((item) => {
    if (item.account_id !== account.account_id) {
      return
    }
    balance += item.type_id === 1 ? Number(item.amount) : -Number(item.amount)
  })
  db.contributions.forEach((item) => {
    if (item.account_id === account.account_id) {
      balance -= Number(item.amount)
    }
  })
  return round2(balance)
}

function checkTransaction(db, groupId, data, current = null) {
  const typeId = Number(data.type_id)
  const amount = round2(data.amount)
  const categoryId = Number(data.category_id)
  const accountId = Number(data.account_id)
  const date = String(data.transaction_date || '').trim()

  if (typeId !== 1 && typeId !== 2) {
    throw new Error('Выберите тип операции')
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Введите сумму больше нуля')
  }
  const category = db.categories.find(
    (item) =>
      item.category_id === categoryId &&
      (item.type_id == null || item.type_id === typeId) &&
      (item.is_system || item.group_id === groupId)
  )
  if (!category) {
    throw new Error('Выберите категорию')
  }
  const account = db.accounts.find(
    (item) => item.account_id === accountId && item.group_id === groupId
  )
  if (!account) {
    throw new Error('Выберите счёт')
  }
  if (account.is_archived && (!current || current.account_id !== accountId)) {
    throw new Error('Счёт в архиве, выберите другой')
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Укажите дату')
  }

  return {
    type_id: typeId,
    amount,
    category_id: categoryId,
    account_id: accountId,
    currency_id: account.currency_id,
    transaction_date: date,
    transaction_comment: String(data.transaction_comment || '').trim().slice(0, 200)
  }
}

export function getSession() {
  const db = readDb()
  const current = resolveSession(db)
  if (!current) {
    return null
  }
  return sessionResponse(current)
}

export function login(identifier, password) {
  const value = String(identifier || '').trim().toLowerCase()
  if (!value || !password) {
    throw new Error('Введите логин и пароль')
  }
  const db = readDb()
  const user = db.users.find(
    (item) => item.is_active && (item.login === value || item.email === value)
  )
  if (!user || user.user_password !== password) {
    throw new Error('Неверный логин или пароль')
  }
  const member = db.members.find((item) => item.user_id === user.user_id)
  const group = member ? db.groups.find((item) => item.group_id === member.group_id) : null
  if (!group) {
    throw new Error('У аккаунта нет семьи')
  }
  saveSession(user.user_id, group.group_id)
  return sessionResponse({ user, group, member })
}

export function register(form) {
  const name = String(form.user_name || '').trim()
  const loginValue = String(form.login || '').trim().toLowerCase()
  const email = normalizeEmail(form.email)
  const password = String(form.password || '')
  const familyName = String(form.group_name || '').trim()

  if (name.length < 2) {
    throw new Error('Укажите имя и фамилию')
  }
  if (!/^[a-z0-9_]{3,20}$/.test(loginValue)) {
    throw new Error('Логин должен быть от 3 до 20 символов: латинские буквы, цифры и _')
  }
  if (!isEmail(email)) {
    throw new Error('Введите корректный email')
  }
  if (password.length < 6) {
    throw new Error('Пароль должен быть не короче 6 символов')
  }

  const db = readDb()
  if (db.users.some((item) => item.login === loginValue)) {
    throw new Error('Такой логин уже занят')
  }
  if (db.users.some((item) => item.email === email)) {
    throw new Error('Этот email уже зарегистрирован')
  }

  const parts = name.split(/\s+/)
  let groupName = familyName
  if (!groupName) {
    groupName = parts.length > 1 ? `Семья ${parts[parts.length - 1]}` : `Бюджет ${parts[0]}`
  }
  groupName = groupName.slice(0, 50)

  const today = todayISO()
  const user = {
    user_id: nextId(db.users, 'user_id'),
    login: loginValue,
    email,
    user_name: name.slice(0, 50),
    date_of_creation: today,
    is_active: true,
    user_password: password
  }
  const group = {
    group_id: nextId(db.groups, 'group_id'),
    group_name: groupName,
    description: '',
    date_of_creation: today,
    currency_id: 'RUB'
  }
  const member = {
    group_member_id: nextId(db.members, 'group_member_id'),
    group_id: group.group_id,
    user_id: user.user_id,
    is_owner: true,
    date_of_joining: today
  }
  const account = {
    account_id: nextId(db.accounts, 'account_id'),
    account_name: 'Основная карта',
    initial_balance: 0,
    is_archived: false,
    group_id: group.group_id,
    currency_id: 'RUB'
  }

  db.users.push(user)
  db.groups.push(group)
  db.members.push(member)
  db.accounts.push(account)
  writeDb(db)
  saveSession(user.user_id, group.group_id)
  return sessionResponse({ user, group, member })
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}

export function resetDemoData() {
  ;[DB_KEY, SESSION_KEY, ...OLD_KEYS].forEach((key) => localStorage.removeItem(key))
}

export function getBudgetData(groupId) {
  const db = readDb()
  const group = db.groups.find((item) => item.group_id === groupId)
  if (!group) {
    return null
  }

  const users = new Map(db.users.map((item) => [item.user_id, item]))
  const categories = new Map(db.categories.map((item) => [item.category_id, item]))
  const accountsById = new Map(db.accounts.map((item) => [item.account_id, item]))
  const currencies = new Map(db.currencies.map((item) => [item.currency_id, item]))

  const groupGoals = db.goals.filter((item) => item.group_id === groupId)
  const goalIds = new Set(groupGoals.map((item) => item.goal_id))
  const groupContributions = db.contributions.filter((item) => goalIds.has(item.goal_id))

  const savedByGoal = new Map()
  const contributionCount = new Map()
  groupContributions.forEach((item) => {
    savedByGoal.set(item.goal_id, round2((savedByGoal.get(item.goal_id) || 0) + Number(item.amount)))
    contributionCount.set(item.goal_id, (contributionCount.get(item.goal_id) || 0) + 1)
  })

  const groupAccounts = db.accounts
    .filter((item) => item.group_id === groupId)
    .sort((a, b) => a.account_id - b.account_id)
    .map((item) => ({
      ...item,
      balance: accountBalance(db, item)
    }))

  const members = db.members
    .filter((item) => item.group_id === groupId && users.has(item.user_id))
    .map((item) => ({ ...publicMember(item), ...publicUser(users.get(item.user_id)) }))

  const transactions = db.transactions
    .filter((item) => item.group_id === groupId)
    .map((item) => {
      const category = categories.get(item.category_id)
      const author = users.get(item.created_by)
      const account = accountsById.get(item.account_id)
      return {
        ...item,
        category_name: category ? category.category_name : 'Другое',
        category_color: category && category.color ? category.color : '#6b7a8f',
        author_name: author ? author.user_name : 'Бывший участник',
        account_name: account ? account.account_name : 'Удалённый счёт'
      }
    })
    .sort((a, b) => {
      if (a.transaction_date === b.transaction_date) {
        return b.transaction_id - a.transaction_id
      }
      return a.transaction_date < b.transaction_date ? 1 : -1
    })

  const goalNames = new Map(groupGoals.map((item) => [item.goal_id, item.goal_name]))

  const contributions = groupContributions.map((item) => {
    const account = accountsById.get(item.account_id)
    const member = db.members.find((row) => row.group_member_id === item.group_member_id)
    const user = member ? users.get(member.user_id) : null
    return {
      ...item,
      goal_name: goalNames.get(item.goal_id) || 'Удалённая цель',
      account_name: account ? account.account_name : 'Удалённый счёт',
      member_name: user ? user.user_name : 'Бывший участник'
    }
  })

  const goals = groupGoals
    .sort((a, b) => a.goal_id - b.goal_id)
    .map((item) => ({
      ...item,
      saved: savedByGoal.get(item.goal_id) || 0,
      contributions_count: contributionCount.get(item.goal_id) || 0
    }))

  return {
    group: {
      ...publicGroup(group),
      currency_name: currencies.get(group.currency_id)?.currency_name || 'Российский рубль'
    },
    members,
    accounts: groupAccounts,
    categories: db.categories.filter(
      (item) => item.is_system || item.group_id === groupId
    ),
    types: db.types.filter((item) => item.is_system || item.group_id === groupId),
    transactions,
    goals,
    contributions
  }
}

export function addTransaction(groupId, userId, data) {
  const db = readDb()
  const tx = checkTransaction(db, groupId, data)
  db.transactions.push({
    transaction_id: nextId(db.transactions, 'transaction_id'),
    group_id: groupId,
    created_by: userId,
    ...tx,
    time_of_creation: nowLocal()
  })
  writeDb(db)
}

export function updateTransaction(transactionId, data) {
  const db = readDb()
  const target = db.transactions.find((item) => item.transaction_id === transactionId)
  if (!target) {
    throw new Error('Операция не найдена')
  }
  const tx = checkTransaction(db, target.group_id, data, target)
  Object.assign(target, tx)
  writeDb(db)
}

export function deleteTransaction(transactionId) {
  const db = readDb()
  db.transactions = db.transactions.filter((item) => item.transaction_id !== transactionId)
  writeDb(db)
}

export function addAccount(groupId, data) {
  const name = String(data.account_name || '').trim()
  const initial = round2(data.initial_balance)
  if (name.length < 2) {
    throw new Error('Укажите название счёта')
  }
  if (!Number.isFinite(initial) || initial < 0) {
    throw new Error('Начальный остаток не может быть отрицательным')
  }
  const db = readDb()
  const group = db.groups.find((item) => item.group_id === groupId)
  if (!group) {
    throw new Error('Семья не найдена')
  }
  db.accounts.push({
    account_id: nextId(db.accounts, 'account_id'),
    account_name: name.slice(0, 150),
    initial_balance: initial,
    is_archived: false,
    group_id: groupId,
    currency_id: group.currency_id
  })
  writeDb(db)
}

export function updateAccount(accountId, data) {
  const name = String(data.account_name || '').trim()
  const initial = round2(data.initial_balance)
  if (name.length < 2) {
    throw new Error('Укажите название счёта')
  }
  if (!Number.isFinite(initial) || initial < 0) {
    throw new Error('Начальный остаток не может быть отрицательным')
  }
  const db = readDb()
  const account = db.accounts.find((item) => item.account_id === accountId)
  if (!account) {
    throw new Error('Счёт не найден')
  }
  account.account_name = name.slice(0, 150)
  account.initial_balance = initial
  writeDb(db)
}

export function setAccountArchived(accountId, archived) {
  const db = readDb()
  const account = db.accounts.find((item) => item.account_id === accountId)
  if (!account) {
    throw new Error('Счёт не найден')
  }
  if (archived) {
    const activeCount = db.accounts.filter(
      (item) => item.group_id === account.group_id && !item.is_archived
    ).length
    if (activeCount <= 1) {
      throw new Error('Нельзя архивировать единственный активный счёт')
    }
  }
  account.is_archived = Boolean(archived)
  writeDb(db)
}

export function addGoal(groupId, userId, data) {
  const name = String(data.goal_name || '').trim()
  const amount = round2(data.amount)
  const comment = String(data.goal_comment || '').trim().slice(0, 300)
  const deadline = String(data.planned_date_of_finish || '').trim()

  if (name.length < 2) {
    throw new Error('Укажите название цели')
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Введите сумму цели больше нуля')
  }
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    throw new Error('Укажите корректную дату')
  }
  const today = todayISO()
  if (deadline && deadline < today) {
    throw new Error('Дата окончания не может быть в прошлом')
  }

  const db = readDb()
  const group = db.groups.find((item) => item.group_id === groupId)
  if (!group) {
    throw new Error('Семья не найдена')
  }
  db.goals.push({
    goal_id: nextId(db.goals, 'goal_id'),
    goal_name: name.slice(0, 50),
    goal_comment: comment,
    date_of_start: today,
    planned_date_of_finish: deadline || null,
    actual_date_of_finish: null,
    amount,
    planned_payment_amount: null,
    payment_period: null,
    group_id: groupId,
    currency_id: group.currency_id,
    created_by: userId
  })
  writeDb(db)
}

export function contributeToGoal(goalId, accountId, value) {
  const amount = round2(value)
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Введите сумму больше нуля')
  }
  const db = readDb()
  const current = requireSession(db)
  const goal = db.goals.find((item) => item.goal_id === goalId)
  if (!goal || goal.group_id !== current.group.group_id) {
    throw new Error('Цель не найдена')
  }
  const account = db.accounts.find(
    (item) =>
      item.account_id === accountId &&
      item.group_id === goal.group_id &&
      !item.is_archived
  )
  if (!account) {
    throw new Error('Выберите активный счёт')
  }

  const saved = db.contributions
    .filter((item) => item.goal_id === goalId)
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const left = round2(Number(goal.amount) - saved)
  if (left <= 0) {
    throw new Error('Цель уже достигнута')
  }
  if (amount > left) {
    throw new Error(`Сумма больше остатка: осталось ${money(left)}`)
  }
  const available = accountBalance(db, account)
  if (amount > available) {
    throw new Error(`На счёте «${account.account_name}» доступно ${money(available)}`)
  }

  db.contributions.push({
    goal_contribution_id: nextId(db.contributions, 'goal_contribution_id'),
    amount,
    time_of_contribution: nowLocal(),
    goal_id: goalId,
    group_member_id: current.member.group_member_id,
    currency_id: account.currency_id,
    transaction_id: null,
    account_id: accountId
  })
  if (saved + amount >= Number(goal.amount)) {
    goal.actual_date_of_finish = todayISO()
  }
  writeDb(db)
}

export function deleteGoal(goalId) {
  const db = readDb()
  db.goals = db.goals.filter((item) => item.goal_id !== goalId)
  db.contributions = db.contributions.filter((item) => item.goal_id !== goalId)
  writeDb(db)
}

export function addMember(groupId, data) {
  const name = String(data.user_name || '').trim()
  const email = normalizeEmail(data.email)
  if (name.length < 2) {
    throw new Error('Укажите имя участника')
  }
  if (!isEmail(email)) {
    throw new Error('Введите корректный email')
  }

  const db = readDb()
  const current = requireSession(db)
  if (current.member.group_id !== groupId || !current.member.is_owner) {
    throw new Error('Добавлять участников может только владелец семьи')
  }
  const existing = db.users.find((item) => item.email === email)
  if (existing) {
    const inFamily = db.members.some(
      (item) => item.group_id === groupId && item.user_id === existing.user_id
    )
    if (inFamily) {
      throw new Error('Этот участник уже в семье')
    }
    throw new Error('Пользователь с таким email уже зарегистрирован в другой семье')
  }

  let base = email
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^_+|_+$/g, '')
  if (base.length < 3) {
    base = 'user'
  }
  let loginValue = base.slice(0, 16)
  let index = 2
  while (db.users.some((item) => item.login === loginValue)) {
    loginValue = `${base.slice(0, 14)}${index}`
    index += 1
  }

  const today = todayISO()
  const user = {
    user_id: nextId(db.users, 'user_id'),
    login: loginValue,
    email,
    user_name: name.slice(0, 50),
    date_of_creation: today,
    is_active: true,
    user_password: '123456'
  }
  db.users.push(user)
  db.members.push({
    group_member_id: nextId(db.members, 'group_member_id'),
    group_id: groupId,
    user_id: user.user_id,
    is_owner: false,
    date_of_joining: today
  })
  writeDb(db)
  return { user: publicUser(user), password: '123456' }
}

export function removeMember(groupId, userId) {
  const db = readDb()
  const current = requireSession(db)
  if (current.member.group_id !== groupId || !current.member.is_owner) {
    throw new Error('Удалять участников может только владелец семьи')
  }
  if (userId === current.user.user_id) {
    throw new Error('Нельзя удалить самого себя')
  }
  const target = db.members.find(
    (item) => item.group_id === groupId && item.user_id === userId
  )
  if (!target) {
    throw new Error('Участник не найден')
  }
  if (target.is_owner) {
    throw new Error('Нельзя удалить владельца семьи')
  }
  db.members = db.members.filter(
    (item) => !(item.group_id === groupId && item.user_id === userId)
  )
  writeDb(db)
}
