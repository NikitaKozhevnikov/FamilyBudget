import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

function daysAgo(days) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}

function daysFromNow(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

async function main() {
  console.log('Начинаем заполнение БД...')

  // валюта
  await prisma.currency.upsert({
    where: { currency_id: 'RUB' },
    update: {},
    create: { currency_id: 'RUB', currency_name: 'Российский рубль' }
  })

  // типы операций
  const types = [
    { type_id: 1, type_name: 'Доход', is_system: true },
    { type_id: 2, type_name: 'Расход', is_system: true }
  ]
  for (const t of types) {
    await prisma.type.upsert({
      where: { type_id: t.type_id },
      update: {},
      create: t
    })
  }

  // категории
 const categories = [
    { category_id: 1, category_name: 'Продукты', is_system: true },
    { category_id: 2, category_name: 'Жильё', is_system: true },
    { category_id: 3, category_name: 'Транспорт', is_system: true },
    { category_id: 4, category_name: 'Кафе и рестораны', is_system: true },
    { category_id: 5, category_name: 'Развлечения', is_system: true },
    { category_id: 6, category_name: 'Здоровье', is_system: true },
    { category_id: 7, category_name: 'Покупки', is_system: true },
    { category_id: 8, category_name: 'Другое', is_system: true },
    { category_id: 9, category_name: 'Зарплата', is_system: true },
    { category_id: 10, category_name: 'Фриланс', is_system: true },
    { category_id: 11, category_name: 'Подарки', is_system: true },
    { category_id: 12, category_name: 'Проценты по вкладам', is_system: true }
  ]
  for (const c of categories) {
    await prisma.category.upsert({
      where: { category_id: c.category_id },
      update: {},
      create: c
    })
  }

  // роли и права
  const ownerRole = await prisma.role_system.upsert({
    where: { role_id: 1 },
    update: {},
    create: { role_name: 'Владелец' }
  })
  const memberRole = await prisma.role_system.upsert({
    where: { role_id: 2 },
    update: {},
    create: { role_name: 'Участник' }
  })

  const fullPerm = await prisma.permission_system.upsert({
    where: { code: 'MANAGE_ALL' },
    update: {},
    create: { code: 'MANAGE_ALL', description: 'Полный доступ к группе и участникам' }
  })
  const basicPerm = await prisma.permission_system.upsert({
    where: { code: 'EDIT_BUDGET' },
    update: {},
    create: { code: 'EDIT_BUDGET', description: 'Работа со счетами, операциями и целями' }
  })

  const ownerRolePerm = await prisma.role_permission.upsert({
    where: { role_id_permission_id: { role_id: ownerRole.role_id, permission_id: fullPerm.permission_id } },
    update: {},
    create: { role_id: ownerRole.role_id, permission_id: fullPerm.permission_id }
  })
  const memberRolePerm = await prisma.role_permission.upsert({
    where: { role_id_permission_id: { role_id: memberRole.role_id, permission_id: basicPerm.permission_id } },
    update: {},
    create: { role_id: memberRole.role_id, permission_id: basicPerm.permission_id }
  })

  // пользователи (пароль 123456)
  const hashedPassword = await bcrypt.hash('123456', 10)
  const existingDemo = await prisma.user_system.findUnique({ where: { login: 'demo' } })

  if (!existingDemo) {
    const alex = await prisma.user_system.create({
      data: {
        login: 'demo',
        email: 'demo@family.ru',
        user_name: 'Алексей Соколов',
        date_of_creation: daysAgo(150),
        user_password: hashedPassword
      }
    })
    const maria = await prisma.user_system.create({
      data: {
        login: 'maria',
        email: 'maria@family.ru',
        user_name: 'Мария Соколова',
        date_of_creation: daysAgo(140),
        user_password: hashedPassword
      }
    })
    const anna = await prisma.user_system.create({
      data: {
        login: 'anna',
        email: 'anna@family.ru',
        user_name: 'Анна Соколова',
        date_of_creation: daysAgo(120),
        user_password: hashedPassword
      }
    })

    // 6. Демо-семья и участники
    const group = await prisma.group_system.create({
      data: {
        group_name: 'Семья Соколовых',
        description: 'Общий бюджет семьи',
        date_of_creation: daysAgo(150),
        currency_id: 'RUB'
      }
    })

    const mAlex = await prisma.group_member.create({
      data: {
        group_id: group.group_id,
        user_id: alex.user_id,
        role_permission_id: ownerRolePerm.role_permission_id,
        is_owner: true,
        date_of_joining: daysAgo(150)
      }
    })
    const mMaria = await prisma.group_member.create({
      data: {
        group_id: group.group_id,
        user_id: maria.user_id,
        role_permission_id: memberRolePerm.role_permission_id,
        is_owner: false,
        date_of_joining: daysAgo(140)
      }
    })
    await prisma.group_member.create({
      data: {
        group_id: group.group_id,
        user_id: anna.user_id,
        role_permission_id: memberRolePerm.role_permission_id,
        is_owner: false,
        date_of_joining: daysAgo(120)
      }
    })

    // счета
    const cardAcc = await prisma.account.create({
      data: {
        account_name: 'Основная карта',
        initial_balance: 0,
        group_id: group.group_id,
        currency_id: 'RUB'
      }
    })
    const cashAcc = await prisma.account.create({
      data: {
        account_name: 'Наличные',
        initial_balance: 10000,
        group_id: group.group_id,
        currency_id: 'RUB'
      }
    })

    // транзакции
    await prisma.transaction_system.createMany({
      data: [
        { amount: 60000, transaction_comment: 'Зарплата', transaction_date: daysAgo(3), account_id: cardAcc.account_id, created_by: alex.user_id, category_id: 9, type_id: 1, currency_id: 'RUB' },
        { amount: 45000, transaction_comment: 'Зарплата', transaction_date: daysAgo(2), account_id: cardAcc.account_id, created_by: maria.user_id, category_id: 9, type_id: 1, currency_id: 'RUB' },
        { amount: 28000, transaction_comment: 'Квартплата', transaction_date: daysAgo(3), account_id: cardAcc.account_id, created_by: alex.user_id, category_id: 2, type_id: 2, currency_id: 'RUB' },
        { amount: 3900, transaction_comment: 'Хлеб, молоко, овощи', transaction_date: daysAgo(2), account_id: cardAcc.account_id, created_by: alex.user_id, category_id: 1, type_id: 2, currency_id: 'RUB' },
        { amount: 4200, transaction_comment: 'Продукты на неделю', transaction_date: daysAgo(5), account_id: cashAcc.account_id, created_by: maria.user_id, category_id: 1, type_id: 2, currency_id: 'RUB' }
      ]
    })

    // цель + взносы
    const goal = await prisma.goal.create({
      data: {
        goal_name: 'Отпуск на море',
        goal_comment: 'Съездить всей семьёй летом',
        date_of_start: daysAgo(60),
        planned_date_of_finish: daysFromNow(120),
        amount: 120000,
        group_id: group.group_id,
        currency_id: 'RUB',
        created_by: alex.user_id
      }
    })

    await prisma.goal_contribution.createMany({
      data: [
        { amount: 10000, time_of_contribution: daysAgo(40), goal_id: goal.goal_id, group_member_id: mAlex.group_member_id, currency_id: 'RUB', account_id: cardAcc.account_id },
        { amount: 12000, time_of_contribution: daysAgo(20), goal_id: goal.goal_id, group_member_id: mMaria.group_member_id, currency_id: 'RUB', account_id: cardAcc.account_id }
      ]
    })
  }

  console.log('База данных успешно заполнена!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
