import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import App from './src/App'
import Modal from './src/components/Modal'
import { LocaleProvider } from './src/context/LocaleContext'
import { ThemeProvider } from './src/context/ThemeContext'
import { setLocale } from './src/i18n'
import {
  addAccount,
  addMember,
  addTransaction,
  contributeToGoal,
  getBudgetData,
  getSession,
  login,
  logout,
  register,
  removeMember,
  resetDemoData,
  setAccountArchived,
} from './src/api/db'
import {
  categoryBreakdown,
  formatDate,
  formatMoney,
  getStats,
  goalPercent,
  initials,
} from './src/utils/helpers'

function renderWithProviders(ui) {
  return render(
    <ThemeProvider>
      <LocaleProvider>{ui}</LocaleProvider>
    </ThemeProvider>
  )
}

describe('Фронтенд FamilyBudget — UI, роутинг, утилиты и бизнес-логика', () => {
  beforeEach(() => {
    localStorage.clear()
    resetDemoData()
    setLocale('ru')
    window.history.pushState({}, '', '/')
  })

  test('Главная страница успешно отрисовывается', () => {
    renderWithProviders(<App />)
    expect(screen.getAllByText(/FamilyBudget/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Всё нужное для семейного бюджета/i)).toBeInTheDocument()
  })

  test('Страница входа /login отображает форму и выводит ошибку при пустой отправке', () => {
    window.history.pushState({}, '', '/login')
    renderWithProviders(<App />)
    expect(screen.getByRole('heading', { name: 'Вход в личный кабинет' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Войти' }))
    expect(screen.getByText('Введите логин и пароль')).toBeInTheDocument()
  })

  test('Кнопка «Войти в демо-режим» на /login авторизует пользователя и открывает /app', () => {
    window.history.pushState({}, '', '/login')
    renderWithProviders(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Войти в демо-режим' }))
    expect(window.location.pathname).toBe('/app')
    expect(screen.getByRole('heading', { name: /Здравствуйте, Алексей!/i })).toBeInTheDocument()
  })

  test('Страница регистрации /register проверяет совпадение паролей', () => {
    window.history.pushState({}, '', '/register')
    renderWithProviders(<App />)
    expect(screen.getByRole('heading', { name: 'Создание аккаунта' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Пароль'), { target: { value: '123456' } })
    fireEvent.change(screen.getByLabelText('Повторите пароль'), { target: { value: '654321' } })
    fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(screen.getByText('Пароли не совпадают')).toBeInTheDocument()
  })

  test('Защищённый маршрут /app перенаправляет неавторизованного пользователя на главную', () => {
    window.history.pushState({}, '', '/app')
    renderWithProviders(<App />)
    expect(window.location.pathname).toBe('/')
  })

  test('Компонент Modal отрисовывает заголовок и закрывается по кнопке', () => {
    let closed = false
    renderWithProviders(
      <Modal title="Новый счёт" onClose={() => { closed = true }}>
        <p>Содержимое окна</p>
      </Modal>
    )
    expect(screen.getByText('Новый счёт')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Закрыть'))
    expect(closed).toBe(true)
  })

  test('Утилиты форматирования работают корректно', () => {
    expect(formatMoney(-1500.5)).toBe('−1\u00a0500,5 ₽')
    expect(formatDate('2026-12-27')).toBe('27.12.2026')
    expect(initials('Алексей Соколов')).toBe('АС')
    expect(goalPercent({ saved: 30000, amount: 120000 })).toBe(25)
    expect(goalPercent({ saved: 150000, amount: 100000 })).toBe(100)
  })

  test('Утилита categoryBreakdown корректно группирует расходы по категориям и считает доли', () => {
    const txs = [
      { type_id: 2, category_id: 1, category_name: 'Продукты', color: '#5c9a2f', amount: 3000 },
      { type_id: 2, category_id: 1, category_name: 'Продукты', color: '#5c9a2f', amount: 1000 },
      { type_id:2, category_id: 3, category_name: 'Транспорт', color: '#3b82c4', amount: 1000 },
      { type_id: 1, category_id: 9, category_name: 'Зарплата', color: '#7a8b3a', amount: 50000 },
    ]
    const result = categoryBreakdown(txs, 2)
    expect(result.total).toBe(5000)
    expect(result.items).toHaveLength(2)
    expect(result.items[0].name).toBe('Продукты')
    expect(result.items[0].percent).toBe(80)
  })

  test('Утилита getStats правильно рассчитывает доходы, расходы, накопления и свободные деньги', () => {
    const session = login('demo', '123456')
    const data = getBudgetData(session.group.group_id)
    const stats = getStats(data)
    expect(stats.income).toBeGreaterThan(0)
    expect(stats.expense).toBeGreaterThan(0)
    expect(stats.saved).toBe(94000)
  })

  test('Демо-вход создаёт сессию, а выход очищает её', () => {
    const session = login('demo', '123456')
    expect(session.user.login).toBe('demo')
    expect(getSession()).not.toBeNull()

    logout()
    expect(getSession()).toBeNull()
  })

  test('Регистрация нового пользователя создаёт семью и базовый счёт «Основная карта»', () => {
    const session = register({
      user_name: 'Дарья Тестова',
      login: 'daria_test',
      email: 'daria@test.ru',
      password: 'password123',
    })
    expect(session.group.group_name).toBe('Семья Тестова')

    const data = getBudgetData(session.group.group_id)
    expect(data.accounts).toHaveLength(1)
    expect(data.accounts[0].account_name).toBe('Основная карта')
  })

  test('Запрет архивации единственного активного счёта', () => {
    const session = register({
      user_name: 'Иван Иванов',
      login: 'ivan_test',
      email: 'ivan@test.ru',
      password: 'password123',
    })
    const data = getBudgetData(session.group.group_id)
    const soleAccountId = data.accounts[0].account_id

    expect(() => setAccountArchived(soleAccountId, true)).toThrow(
      'Нельзя архивировать единственный активный счёт'
    )
  })

  test('Добавление дохода и расхода корректно пересчитывает остаток счёта', () => {
    const session = register({
      user_name: 'Ольга Смирнова',
      login: 'olga_test',
      email: 'olga@test.ru',
      password: 'password123',
    })
    const groupId = session.group.group_id
    addAccount(groupId, { account_name: 'Копилка', initial_balance: 1000 })

    const account = getBudgetData(groupId).accounts.find((a) => a.account_name === 'Копилка')

    addTransaction(groupId, session.user.user_id, {
      type_id: 1,
      amount: 5000,
      category_id: 9,
      account_id: account.account_id,
      transaction_date: '2026-12-27',
    })

    addTransaction(groupId, session.user.user_id, {
      type_id: 2,
      amount: 1200,
      category_id: 1,
      account_id: account.account_id,
      transaction_date: '2026-12-27',
    })

    const updated = getBudgetData(groupId).accounts.find((a) => a.account_id === account.account_id)
    expect(updated.balance).toBe(4800)
  })

  test('Пополнение цели уменьшает баланс счёта и увеличивает накопления цели', () => {
    const session = login('demo', '123456')
    const before = getBudgetData(session.group.group_id)
    const goal = before.goals[0]
    const account = before.accounts[0]

    contributeToGoal(goal.goal_id, account.account_id, 5000)

    const after = getBudgetData(session.group.group_id)
    const updatedGoal = after.goals.find((g) => g.goal_id === goal.goal_id)
    const updatedAccount = after.accounts.find((a) => a.account_id === account.account_id)

    expect(updatedGoal.saved).toBe(goal.saved + 5000)
    expect(updatedAccount.balance).toBe(account.balance - 5000)
  })

  test('Владелец семьи может добавить нового участника, а обычный участник — нет', () => {
    const ownerSession = login('demo', '123456')
    const added = addMember(ownerSession.group.group_id, {
      user_name: 'Сергей Соколов',
      email: 'sergey@family.ru',
    })
    expect(added.user.user_name).toBe('Сергей Соколов')

    logout()
    const memberSession = login('maria', '123456')
    expect(() => addMember(memberSession.group.group_id, {
        user_name: 'Гость',
        email: 'guest@family.ru',
      })
    ).toThrow('Добавлять участников может только владелец семьи')
  })

  test('Владелец семьи не может удалить самого себя', () => {
    const ownerSession = login('demo', '123456')
    expect(() =>
      removeMember(ownerSession.group.group_id, ownerSession.user.user_id)
    ).toThrow('Нельзя удалить самого себя')
  })
})