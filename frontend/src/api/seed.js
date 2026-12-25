function pad(value) {
  return String(value).padStart(2, '0')
}

function dateFromToday(offsetDays) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function daysAgo(days) {
  return dateFromToday(-days)
}

export const CURRENCIES = [
  { currency_id: 'RUB', currency_name: 'Российский рубль' }
]

export const TYPES = [
  { type_id: 1, type_name: 'Доход', is_system: true, group_id: null },
  { type_id: 2, type_name: 'Расход', is_system: true, group_id: null }
]

export const CATEGORIES = [
  { category_id: 1, category_name: 'Продукты', type_id: 2, is_system: true, group_id: null, color: '#5c9a2f' },
  { category_id: 2, category_name: 'Жильё', type_id: 2, is_system: true, group_id: null, color: '#9b6bd1' },
  { category_id: 3, category_name: 'Транспорт', type_id: 2, is_system: true, group_id: null, color: '#3b82c4' },
  { category_id: 4, category_name: 'Кафе и рестораны', type_id: 2, is_system: true, group_id: null, color: '#e38b2c' },
  { category_id: 5, category_name: 'Развлечения', type_id: 2, is_system: true, group_id: null, color: '#d9544d' },
  { category_id: 6, category_name: 'Здоровье', type_id: 2, is_system: true, group_id: null, color: '#2fa39a' },
  { category_id: 7, category_name: 'Покупки', type_id: 2, is_system: true, group_id: null, color: '#c9a227' },
  { category_id: 8, category_name: 'Другое', type_id: 2, is_system: true, group_id: null, color: '#6b7a8f' },
  { category_id: 9, category_name: 'Зарплата', type_id: 1, is_system: true, group_id: null, color: '#7a8b3a' },
  { category_id: 10, category_name: 'Фриланс', type_id: 1, is_system: true, group_id: null, color: '#2fa39a' },
  { category_id: 11, category_name: 'Подарки', type_id: 1, is_system: true, group_id: null, color: '#d16ba5' },
  { category_id: 12, category_name: 'Проценты по вкладам', type_id: 1, is_system: true, group_id: null, color: '#6b7a8f' }
]

export function createSeedData() {
  const transactions = []

  function addTransaction(days, typeId, categoryId, amount, userId, accountId, comment) {
    const date = daysAgo(days)
    transactions.push({
      transaction_id: transactions.length + 1,
      amount,
      transaction_comment: comment,
      transaction_date: date,
      time_of_creation: `${date}T12:00:00`,
      account_id: accountId,
      created_by: userId,
      category_id: categoryId,
      type_id: typeId,
      currency_id: 'RUB',
      group_id: 1
    })
  }

  addTransaction(55, 1, 9, 60000, 1, 1, 'Зарплата за прошлый месяц')
  addTransaction(54, 1, 9, 45000, 2, 2, 'Зарплата за прошлый месяц')
  addTransaction(35, 1, 10, 8000, 1, 1, 'Вёрстка сайта')
  addTransaction(25, 1, 9, 60000, 1, 1, 'Зарплата')
  addTransaction(24, 1, 9, 45000, 2, 1, 'Зарплата')
  addTransaction(10, 1, 10, 7000, 2, 1, 'Правки в проекте')
  addTransaction(3, 1, 9, 60000, 1, 1, 'Зарплата')
  addTransaction(2, 1, 9, 45000, 2, 1, 'Зарплата')

  addTransaction(48, 2, 2, 28000, 1, 1, 'Квартплата')
  addTransaction(45, 2, 3, 1800, 1, 1, 'Проездной')
  addTransaction(38, 2, 4, 1600, 1, 1, 'Обед в кафе')
  addTransaction(35, 2, 5, 2400, 1, 1, 'Кино')
  addTransaction(30, 2, 2, 28000, 1, 1, 'Квартплата')
  addTransaction(20, 2, 3, 2200, 1, 1, 'Бензин')
  addTransaction(15, 2, 4, 2100, 1, 1, 'Ужин с друзьями')
  addTransaction(7, 2, 7, 3200, 1, 1, 'Кроссовки')
  addTransaction(5, 2, 3, 1500, 1, 1, 'Такси')
  addTransaction(4, 2, 4, 1300, 1, 1, 'Кофе и круассан')
  addTransaction(3, 2, 2, 28000, 1, 1, 'Квартплата')
  addTransaction(2, 2, 1, 3900, 1, 1, 'Хлеб, молоко, овощи')
  addTransaction(1, 2, 5, 1200, 1, 1, 'Кино')

  addTransaction(50, 2, 1, 4200, 2, 2, 'Продукты на неделю')
  addTransaction(40, 2, 1, 3800, 2, 2, 'Продукты')
  addTransaction(28, 2, 1, 5100, 2, 2, 'Продукты на неделю')
  addTransaction(27, 2, 6, 3200, 2, 2, 'Аптека')
  addTransaction(24, 2, 7, 4500, 2, 2, 'Зимняя куртка')
  addTransaction(18, 2, 1, 4600, 2, 2, 'Продукты')
  addTransaction(14, 2, 5, 1900, 2, 2, 'Настольные игры')
  addTransaction(10, 2, 1, 5300, 2, 2, 'Продукты')
  addTransaction(8, 2, 6, 2200, 2, 2, 'Витамины')

  const contributions = []

  function addContribution(goalId, memberId, amount, days) {
    const date = daysAgo(days)
    contributions.push({
      goal_contribution_id: contributions.length + 1,
      amount,
      time_of_contribution: `${date}T15:00:00`,
      goal_id: goalId,
      group_member_id: memberId,
      currency_id: 'RUB',
      transaction_id: null,
      account_id: 1
    })
  }

  addContribution(1, 1, 10000, 40)
  addContribution(1, 2, 12000, 20)
  addContribution(1, 1, 12000, 5)
  addContribution(2, 1, 8000, 35)
  addContribution(2, 1, 12000, 15)
  addContribution(3, 2, 20000, 30)
  addContribution(3, 1, 20000, 10)

  return {
    currencies: CURRENCIES,
    types: TYPES,
    categories: CATEGORIES,
    users: [
      {
        user_id: 1,
        login: 'demo',
        email: 'demo@family.ru',
        user_name: 'Алексей Соколов',
        date_of_creation: daysAgo(150),
        is_active: true,
        user_password: '123456'
      },
      {
        user_id: 2,
        login: 'maria',
        email: 'maria@family.ru',
        user_name: 'Мария Соколова',
        date_of_creation: daysAgo(140),
        is_active: true,
        user_password: '123456'
      },
      {
        user_id: 3,
        login: 'anna',
        email: 'anna@family.ru',
        user_name: 'Анна Соколова',
        date_of_creation: daysAgo(120),
        is_active: true,
        user_password: '123456'
      }
    ],
    groups: [
      {
        group_id: 1,
        group_name: 'Семья Соколовых',
        description: 'Общий бюджет семьи',
        date_of_creation: daysAgo(150),
        currency_id: 'RUB'
      }
    ],
    members: [
      { group_member_id: 1, group_id: 1, user_id: 1, is_owner: true, date_of_joining: daysAgo(150) },
      { group_member_id: 2, group_id: 1, user_id: 2, is_owner: false, date_of_joining: daysAgo(140) },
      { group_member_id: 3, group_id: 1, user_id: 3, is_owner: false, date_of_joining: daysAgo(120) }
    ],
    accounts: [
      {
        account_id: 1,
        account_name: 'Основная карта',
        initial_balance: 0,
        is_archived: false,
        group_id: 1,
        currency_id: 'RUB'
      },
      {
        account_id: 2,
        account_name: 'Наличные',
        initial_balance: 10000,
        is_archived: false,
        group_id: 1,
        currency_id: 'RUB'
      }
    ],
    transactions,
    goals: [
      {
        goal_id: 1,
        goal_name: 'Отпуск на море',
        goal_comment: 'Съездить всей семьёй летом',
        date_of_start: daysAgo(60),
        planned_date_of_finish: dateFromToday(120),
        actual_date_of_finish: null,
        amount: 120000,
        planned_payment_amount: null,
        payment_period: null,
        group_id: 1,
        currency_id: 'RUB',
        created_by: 1
      },
      {
        goal_id: 2,
        goal_name: 'Новый ноутбук',
        goal_comment: 'Для учёбы и работы',
        date_of_start: daysAgo(45),
        planned_date_of_finish: dateFromToday(90),
        actual_date_of_finish: null,
        amount: 80000,
        planned_payment_amount: null,
        payment_period: null,
        group_id: 1,
        currency_id: 'RUB',
        created_by: 2
      },
      {
        goal_id: 3,
        goal_name: 'Ремонт кухни',
        goal_comment: 'Заменить мебель и технику',
        date_of_start: daysAgo(30),
        planned_date_of_finish: dateFromToday(180),
        actual_date_of_finish: null,
        amount: 250000,
        planned_payment_amount: null,
        payment_period: null,
        group_id: 1,
        currency_id: 'RUB',
        created_by: 1
      }
    ],
    contributions
  }
}
