import { prisma } from '../../common/utils/prisma.js'
import { serialize } from '../../common/utils/helpers.js'

// создание цели
export async function createGoal(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const userId = BigInt(req.user.user_id)
    const { goal_name, amount, goal_comment, planned_date_of_finish } = req.body

    const name = String(goal_name || '').trim()
    const targetAmount = Number(amount)
    const comment = String(goal_comment || '').trim().slice(0, 300) || null
    const deadline = String(planned_date_of_finish || '').trim()

    if (name.length < 2) {
      return res.status(400).json({ message: 'Укажите название цели' })
    }
    if (Number.isNaN(targetAmount) || targetAmount <= 0) {
      return res.status(400).json({ message: 'Введите сумму цели больше нуля' })
    }

    let finishDate = null
    if (deadline) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
        return res.status(400).json({ message: 'Укажите корректную дату' })
      }
      finishDate = new Date(deadline)
    }

    const group = await prisma.group_system.findUnique({ where: { group_id: groupId } })

    const goal = await prisma.goal.create({
      data: {
        goal_name: name.slice(0, 50),
        goal_comment: comment,
        planned_date_of_finish: finishDate,
        amount: targetAmount,
        group_id: groupId,
        currency_id: group.currency_id,
        created_by: userId
      }
    })

    res.status(201).json(serialize(goal))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при создании цели' })
  }
}

// вложиться в цель со счета
export async function contributeToGoal(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const userId = BigInt(req.user.user_id)
    const goalId = BigInt(req.params.id)
    const accountId = BigInt(req.body.account_id)
    const amount = Number(req.body.amount)

    if (Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Введите сумму больше нуля' })
    }

    const member = await prisma.group_member.findFirst({
      where: { group_id: groupId, user_id: userId }
    })
    if (!member) {
      return res.status(403).json({ message: 'Вы не состоите в этой семье' })
    }

    const goal = await prisma.goal.findFirst({
      where: { goal_id: goalId, group_id: groupId },
      include: { goal_contribution: true }
    })
    if (!goal) {
      return res.status(404).json({ message: 'Цель не найдена' })
    }

    const account = await prisma.account.findFirst({
      where: { account_id: accountId, group_id: groupId, is_archived: false }
    })
    if (!account) {
      return res.status(400).json({ message: 'Выберите активный счёт' })
    }

    // сколько осталось накопить до цели
    let saved = 0
    for (const c of goal.goal_contribution) {
      saved += Number(c.amount)
    }
    const left = Number(goal.amount) - saved

    if (left <= 0) {
      return res.status(400).json({ message: 'Цель уже достигнута' })
    }
    if (amount > left) {
      return res.status(400).json({ message: `Сумма больше остатка: осталось ${left} ₽` })
    }

    // текущий доступный остаток на счёте
    const txs = await prisma.transaction_system.findMany({ where: { account_id: accountId } })
    const contribs = await prisma.goal_contribution.findMany({ where: { account_id: accountId } })

    let available = Number(account.initial_balance)
    for (const tx of txs) {
      available += tx.type_id === 1 ? Number(tx.amount) : -Number(tx.amount)
    }
    for (const c of contribs) {
      available -= Number(c.amount)
    }

    if (amount > available) {
      return res.status(400).json({ message: `На счёте «${account.account_name}» доступно ${available} ₽` })
    }

    // запись о пополнении
    const contribution = await prisma.goal_contribution.create({
      data: {
        amount,
        goal_id: goalId,
        group_member_id: member.group_member_id,
        currency_id: account.currency_id,
        account_id: accountId
      }
    })

    // если цель закрыта ставим дату завершения
    if (saved + amount >= Number(goal.amount)) {
      await prisma.goal.update({
        where: { goal_id: goalId },
        data: { actual_date_of_finish: new Date() }
      })
    }

    res.status(201).json(serialize(contribution))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при пополнении цели' })
  }
}

// удаление цели (взносы удаляются, деньги возвращаются в баланс счёта)
export async function deleteGoal(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const goalId = BigInt(req.params.id)

    const goal = await prisma.goal.findFirst({
      where: { goal_id: goalId, group_id: groupId }
    })
    if (!goal) {
      return res.status(404).json({ message: 'Цель не найдена' })
    }

    // сначала связанные пополнения, потом сама цель
    await prisma.goal_contribution.deleteMany({
      where: { goal_id: goalId }
    })
    await prisma.goal.delete({
      where: { goal_id: goalId }
    })

    res.json({ message: 'Цель удалена' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при удалении цели' })
  }
}
