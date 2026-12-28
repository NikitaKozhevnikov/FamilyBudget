export function serialize(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) => {
      if (typeof value === 'bigint') {
        return Number(value) //конвертация bigint в number тип
      }
        // обработка вещественных prisma-чисел для корректной обработки 
      if (value !== null && typeof value === 'object' && typeof value.toNumber === 'function') {
        return value.toNumber()
      }
      return value
    })
  )
}

export function formatDateISO(dateObj) {
  if (!dateObj) return null
  const d = new Date(dateObj)
  return d.toISOString().slice(0, 10)
}

export function isIncomeCategory(name) {
  return (
    name === 'Зарплата' ||
    name === 'Пенсия' ||
    name === 'Стипендия' ||
    name === 'Пособия и выплаты' ||
    name === 'Фриланс' ||
    name === 'Кэшбэк' ||
    name === 'Подарки' ||
    name === 'Проценты по вкладам'
  )
}

export async function getAccountBalance(prisma, accountId, ignoreTxId = null) {
  const account = await prisma.account.findUnique({ where: { account_id: accountId } })
  if (!account) return 0

  const txs = await prisma.transaction_system.findMany({ where: { account_id: accountId } })
  const contribs = await prisma.goal_contribution.findMany({ where: { account_id: accountId } })

  let balance = Number(account.initial_balance)
  for (const tx of txs) {
    if (ignoreTxId && tx.transaction_id === ignoreTxId) {
      continue
    }
    if (tx.type_id === 1) {
      balance += Number(tx.amount)
    } else {
      balance -= Number(tx.amount)
    }
  }
  for (const c of contribs) {
    balance -= Number(c.amount)
  }

  return Math.round(balance * 100) / 100
}