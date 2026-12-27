import { prisma } from '../../common/utils/prisma.js'
import { serialize } from '../../common/utils/helpers.js'

// создание счета
export async function createAccount(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const { account_name, initial_balance } = req.body

    const name = String(account_name || '').trim()
    const initial = Number(initial_balance || 0)

    if (name.length < 2) {
      return res.status(400).json({ message: 'Укажите название счёта' })
    }
    if (Number.isNaN(initial) || initial < 0) {
      return res.status(400).json({ message: 'Начальный остаток не может быть отрицательным' })
    }

    const group = await prisma.group_system.findUnique({ where: { group_id: groupId } })
    if (!group) {
      return res.status(404).json({ message: 'Семья не найдена' })
    }

    const account = await prisma.account.create({
      data: {
        account_name: name.slice(0, 150),
        initial_balance: initial,
        is_archived: false,
        group_id: groupId,
        currency_id: group.currency_id
      }
    })

    res.status(201).json(serialize(account))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при создании счёта' })
  }
}

// обновление счета
export async function updateAccount(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const accountId = BigInt(req.params.id)
    const { account_name, initial_balance } = req.body

    const name = String(account_name || '').trim()
    const initial = Number(initial_balance)

    if (name.length < 2) {
      return res.status(400).json({ message: 'Укажите название счёта' })
    }
    if (Number.isNaN(initial) || initial < 0) {
      return res.status(400).json({ message: 'Начальный остаток не может быть отрицательным' })
    }

    const existing = await prisma.account.findFirst({
      where: { account_id: accountId, group_id: groupId }
    })
    if (!existing) {
      return res.status(404).json({ message: 'Счёт не найден' })
    }

    // Считаем, каким станет итоговый баланс счёта с новым начальным остатком
    const txs = await prisma.transaction_system.findMany({ where: { account_id: accountId } })
    const contribs = await prisma.goal_contribution.findMany({ where: { account_id: accountId } })

    let futureBalance = initial
    for (const tx of txs) {
      if (tx.type_id === 1) {
        futureBalance += Number(tx.amount)
      } else {
        futureBalance -= Number(tx.amount)
      }
    }
    for (const c of contribs) {
      futureBalance -= Number(c.amount)
    }

    if (futureBalance < 0) {
      return res.status(400).json({
        message: 'Нельзя уменьшить начальный остаток: итоговый баланс счёта станет отрицательным'
      })
    }

    const updated = await prisma.account.update({
      where: { account_id: accountId },
      data: {
        account_name: name.slice(0, 150),
        initial_balance: initial
      }
    })

    res.json(serialize(updated))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при обновлении счёта' })
  }
}

// архивирование/разархивирование
export async function archiveAccount(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const accountId = BigInt(req.params.id)
    const archived = Boolean(req.body.is_archived)

    const existing = await prisma.account.findFirst({
      where: { account_id: accountId, group_id: groupId }
    })
    if (!existing) {
      return res.status(404).json({ message: 'Счёт не найден' })
    }

    // запрет архивировать единственный активный счёт
    if (archived) {
      const activeCount = await prisma.account.count({
        where: { group_id: groupId, is_archived: false }
      })
      if (activeCount <= 1) {
        return res.status(400).json({ message: 'Нельзя архивировать единственный активный счёт' })
      }
    }

    const updated = await prisma.account.update({
      where: { account_id: accountId },
      data: { is_archived: archived }
    })

    res.json(serialize(updated))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при изменении статуса счёта' })
  }
}