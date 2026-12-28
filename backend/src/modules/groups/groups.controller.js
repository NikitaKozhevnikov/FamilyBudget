import bcrypt from 'bcryptjs'
import {prisma} from '../../common/utils/prisma.js'
import { serialize, formatDateISO } from '../../common/utils/helpers.js'

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6']

export async function getBudgetData(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)

    const group = await prisma.group_system.findUnique({
      where: { group_id: groupId },
      include: { currency: true }
    })
    if (!group) {
      return res.status(404).json({ message: 'Семья не найдена' })
    }

    // все списки из БД по очереди
    const rawMembers = await prisma.group_member.findMany({
      where: { group_id: groupId },
      include: { user_system: true }
    })

    const rawAccounts = await prisma.account.findMany({
      where: { group_id: groupId },
      orderBy: { account_id: 'asc' }
    })

    const rawCategories = await prisma.category.findMany({
      where: { OR: [{ is_system: true }, { group_id: groupId }] },
      orderBy: { category_id: 'asc' }
    })

    const types = await prisma.type.findMany({
      where: { OR: [{ is_system: true }, { group_id: groupId }] }
    })

    const rawTransactions = await prisma.transaction_system.findMany({
      where: { account: { group_id: groupId } },
      include: { category: true, account: true, user_system: true },
      orderBy: [{ transaction_date: 'desc' }, { transaction_id: 'desc' }]
    })

    const rawGoals = await prisma.goal.findMany({
      where: { group_id: groupId },
      orderBy: { goal_id: 'asc' }
    })

    const rawContributions = await prisma.goal_contribution.findMany({
      where: { goal: { group_id: groupId } },
      include: {
        goal: true,
        account: true,
        group_member: { include: { user_system: true } }
      }
    })

    const members = rawMembers.map((m) => ({
      group_member_id: m.group_member_id,
      group_id: m.group_id,
      user_id: m.user_system.user_id,
      user_name: m.user_system.user_name,
      login: m.user_system.login,
      email: m.user_system.email,
      is_owner: m.is_owner,
      date_of_joining: formatDateISO(m.date_of_joining)
    }))

    // текущий баланс каждого счёта
    const accounts = []
    for (const acc of rawAccounts) {
      let balance = Number(acc.initial_balance)

      for (const tx of rawTransactions) {
        if (tx.account_id === acc.account_id) {
          if (tx.type_id === 1) balance += Number(tx.amount) // доход
          else balance -= Number(tx.amount) // расход
        }
      }

      for (const c of rawContributions) {
        if (c.account_id === acc.account_id) {
          balance -= Number(c.amount) // перевод в копилку (цель)
        }
      }

      accounts.push({ ...acc, balance })
    }

    // цвета категорий
    const categories = []
    for (let i = 0; i < rawCategories.length; i++) {
      const cat = rawCategories[i]
      let typeId = 2 // по умолчанию категория расход

      if (
        cat.category_name === 'Зарплата' ||
        cat.category_name === 'Пенсия' ||
        cat.category_name === 'Стипендия' ||
        cat.category_name === 'Пособия и выплаты' ||
        cat.category_name === 'Фриланс' ||
        cat.category_name === 'Кэшбэк' ||
        cat.category_name === 'Подарки' ||
        cat.category_name === 'Проценты по вкладам'
      ) {
        typeId = 1 // доход
      }

      categories.push({
        category_id: cat.category_id,
        category_name: cat.category_name,
        is_system: cat.is_system,
        group_id: cat.group_id,
        type_id: typeId,
        color: COLORS[i % COLORS.length]
      })
    }
    // сбор транзакций с названиями категорий, счетов и именами авторов
    const transactions = rawTransactions.map((tx) => {
      const cat = categories.find((c) => c.category_id === tx.category_id)
      return {
        transaction_id: tx.transaction_id,
        group_id: groupId,
        amount: tx.amount,
        transaction_comment: tx.transaction_comment || '',
        transaction_date: formatDateISO(tx.transaction_date),
        account_id: tx.account_id,
        account_name: tx.account.account_name,
        category_id: tx.category_id,
        category_name: tx.category.category_name,
        category_color: cat ? cat.color : '#6b7a8f',
        type_id: tx.type_id,
        created_by: tx.created_by,
        author_name: tx.user_system.user_name,
        currency_id: tx.currency_id
      }
    })

    // подсчет сколько денег уже накоплено на каждую цель
    const goals = []
    for (const g of rawGoals) {
      let saved = 0
      let count = 0
      for (const c of rawContributions) {
        if (c.goal_id === g.goal_id) {
          saved += Number(c.amount)
          count += 1
        }
      }
      goals.push({
        ...g,
        date_of_start: formatDateISO(g.date_of_start),
        planned_date_of_finish: formatDateISO(g.planned_date_of_finish),
        actual_date_of_finish: formatDateISO(g.actual_date_of_finish),
        saved,
        contributions_count: count
      })
    }

    //  история пополнений целей
    const contributions = rawContributions.map((c) => ({
      goal_contribution_id: c.goal_contribution_id,
      amount: c.amount,
      time_of_contribution: c.time_of_contribution,
      goal_id: c.goal_id,
      account_id: c.account_id,
      goal_name: c.goal.goal_name,
      account_name: c.account.account_name,
      member_name: c.group_member.user_system.user_name
    }))

    res.json(
      serialize({
        group: {
          ...group,
          date_of_creation: formatDateISO(group.date_of_creation),
          currency_name: group.currency?.currency_name || 'Российский рубль'
        },
        members,
        accounts,
        categories,
        types,
        transactions,
        goals,
        contributions
      })
    )
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка загрузки данных бюджета' })
  }
}

export async function addMember(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const currentUserId = BigInt(req.user.user_id)
    const { user_name, email } = req.body

    if (!user_name || !email) {
      return res.status(400).json({ message: 'Укажите имя и email' })
    }

    // является ли текущий пользователь владельцем семьи
    const owner = await prisma.group_member.findFirst({
      where: { group_id: groupId, user_id: currentUserId }
    })
    if (!owner || !owner.is_owner) {
      return res.status(403).json({ message: 'Добавлять может только владелец семьи' })
    }

    const cleanEmail = email.trim().toLowerCase()
    let user = await prisma.user_system.findUnique({ where: { email: cleanEmail } })

    if (user) {
      const alreadyMember = await prisma.group_member.findFirst({
        where: { group_id: groupId, user_id: user.user_id }
      })
      if (alreadyMember) {
        return res.status(400).json({ message: 'Этот участник уже в семье' })
      }
      return res.status(400).json({ message: 'Пользователь с таким email уже в другой семье' })
    }
    const hashedPassword = await bcrypt.hash('123456', 10)
    const login = cleanEmail.split('@')[0] + '_' + Math.floor(Math.random() * 1000)

    user = await prisma.user_system.create({
      data: {
        user_name: user_name.trim(),
        email: cleanEmail,
        login,
        user_password: hashedPassword
      }
    })

    const rolePerm = await prisma.role_permission.findFirst()
    await prisma.group_member.create({
      data: {
        group_id: groupId,
        user_id: user.user_id,
        role_permission_id: rolePerm.role_permission_id,
        is_owner: false
      }
    })

    delete user.user_password
    res.status(201).json(serialize({ user, password: '123456' }))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при добавлении участника' })
  }
}

export async function removeMember(req, res) {
  try {
    const groupId = BigInt(req.user.group_id)
    const currentUserId = BigInt(req.user.user_id)
    const targetUserId = BigInt(req.params.userId)

    const owner = await prisma.group_member.findFirst({
      where: { group_id: groupId, user_id: currentUserId }
    })
    if (!owner || !owner.is_owner) {
      return res.status(403).json({ message: 'Удалять может только владелец семьи' })
    }

    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: 'Нельзя удалить самого себя' })
    }

    const memberToDelete = await prisma.group_member.findFirst({
      where: { group_id: groupId, user_id: targetUserId }
    })
    if (!memberToDelete) {
      return res.status(404).json({ message: 'Участник не найден' })
    }
    if (memberToDelete.is_owner) {
      return res.status(400).json({ message: 'Нельзя удалить владельца семьи' })
    }

    await prisma.group_member.delete({
      where: { group_member_id: memberToDelete.group_member_id }
    })

    res.json({ message: 'Участник удалён' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка при удалении участника' })
  }
}