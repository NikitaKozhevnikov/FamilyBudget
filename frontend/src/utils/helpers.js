import { getLocale } from '../i18n'

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function intlLocale() {
  return getLocale() === 'en' ? 'en-US' : 'ru-RU'
}

export function formatMoney(value) {
  const number = round2(value)
  const text = Math.abs(number).toLocaleString(intlLocale(), { maximumFractionDigits: 2 })
  return `${number < 0 ? '−' : ''}${text} ₽`
}

export function formatPercent(value) {
  return `${Number(value).toLocaleString(intlLocale(), { maximumFractionDigits: 1 })}%`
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

// Последние count месяцев: [{ key: '2026-12', date }]
export function lastMonths(count) {
  const now = new Date()
  const list = []
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1)
    list.push({
      key: `${date.getFullYear()}-${pad(date.getMonth() + 1)}`,
      date
    })
  }
  return list
}

// Доходы и расходы по месяцам за последние count месяцев
export function monthBuckets(transactions, count) {
  const months = lastMonths(count)
  const map = new Map(months.map((item) => [item.key, { ...item, income: 0, expense: 0 }]))
  transactions.forEach((item) => {
    const bucket = map.get(String(item.transaction_date || '').slice(0, 7))
    if (!bucket) {
      return
    }
    if (item.type_id === 1) {
      bucket.income += Number(item.amount)
    } else {
      bucket.expense += Number(item.amount)
    }
  })
  return months.map((item) => map.get(item.key))
}

export function monthLabel(date) {
  const locale = getLocale() === 'en' ? 'en-US' : 'ru-RU'
  return new Intl.DateTimeFormat(locale, { month: 'short' }).format(date)
}

export function formatDate(iso) {
  if (!iso) {
    return '—'
  }
  const [year, month, day] = iso.split('-')
  if (getLocale() === 'en') {
    return `${month}/${day}/${year}`
  }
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
