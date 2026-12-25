function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function pad(value) {
  return String(value).padStart(2, '0')
}

export function formatMoney(value) {
  const number = round2(value)
  const text = Math.abs(number).toLocaleString('ru-RU', { maximumFractionDigits: 2 })
  return `${number < 0 ? '−' : ''}${text} ₽`
}

export function formatPercent(value) {
  return `${Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 1 })}%`
}

export function formatSigned(value) {
  const number = round2(value)
  return `${number > 0 ? '+' : ''}${formatMoney(number)}`
}

export function todayISO() {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function monthStartISO() {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-01`
}

export function formatDate(iso) {
  if (!iso) {
    return '—'
  }
  const [year, month, day] = iso.split('-')
  return `${day}.${month}.${year}`
}

export function initials(name) {
  if (!name) {
    return '?'
  }
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export function getStats(data) {
  let income = 0
  let expense = 0

  data.transactions.forEach((item) => {
    if (item.type_id === 1) {
      income += Number(item.amount)
    } else {
      expense += Number(item.amount)
    }
  })

  const saved = data.goals.reduce((sum, goal) => sum + Number(goal.saved), 0)
  const free = data.accounts
    .filter((account) => !account.is_archived)
    .reduce((sum, account) => sum + Number(account.balance), 0)

  return {
    income: round2(income),
    expense: round2(expense),
    saved: round2(saved),
    free: round2(free)
  }
}

export function goalPercent(goal) {
  if (Number(goal.amount) <= 0) {
    return 0
  }
  return Math.min(100, Math.round((Number(goal.saved) / Number(goal.amount)) * 100))
}

export function categoryBreakdown(transactions, typeId) {
  const map = new Map()

  transactions.forEach((item) => {
    if (item.type_id !== typeId) {
      return
    }
    const current = map.get(item.category_id) || {
      category_id: item.category_id,
      name: item.category_name,
      color: item.category_color,
      amount: 0,
      count: 0
    }
    current.amount += Number(item.amount)
    current.count += 1
    map.set(item.category_id, current)
  })

  const items = Array.from(map.values())
  const total = items.reduce((sum, item) => sum + item.amount, 0)

  return {
    total: round2(total),
    items: items
      .map((item) => ({
        ...item,
        amount: round2(item.amount),
        percent: total > 0 ? Math.round((item.amount / total) * 1000) / 10 : 0
      }))
      .sort((a, b) => b.amount - a.amount)
  }
}
