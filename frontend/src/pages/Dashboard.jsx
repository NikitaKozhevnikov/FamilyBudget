import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { categoryBreakdown, formatDate, formatMoney, formatSigned, getStats, goalPercent } from '../utils/helpers'
import Icon from '../components/Icon'
import catSmall from '../assets/cat-small.png'

export default function Dashboard() {
  const { session } = useAuth()
  const { data } = useBudget()
  const stats = getStats(data)
  const recent = data.transactions.slice(0, 5)
  const goals = data.goals.slice(0, 3)
  const accounts = data.accounts.filter((account) => !account.is_archived)

  const expenseBreakdown = categoryBreakdown(data.transactions, 2)
  const topExpense = expenseBreakdown.items[0]

  let tip = 'Мяу! Добавьте первую операцию, и я подскажу, куда уходит больше всего денег.'
  if (topExpense) {
    tip = `Мяу! Больше всего денег ушло на «${topExpense.name}» — ${formatMoney(topExpense.amount)}.`
  } else if (stats.income > 0) {
    tip = 'Мяу! Доходы уже есть, а расходов пока нет. Самое время пополнить цель.'
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Здравствуйте, {session.user.user_name.split(' ')[0]}!</h1>
          <p>Вот как идут дела у семьи «{data.group.group_name}».</p>
        </div>
        <Link to="/app/transactions?add=1" className="btn btn-primary">
          <Icon name="plus" size={18} />
          Добавить операцию
        </Link>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <span className="stat-icon green">
            <Icon name="wallet" size={22} />
          </span>
          <div>
            <span className="stat-label">Свободные деньги</span>
            <strong className="stat-value">{formatMoney(stats.free)}</strong>
            <small className="stat-sub">на активных счетах семьи</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon blue">
            <Icon name="arrowDown" size={22} />
          </span>
          <div>
            <span className="stat-label">Доходы</span>
            <strong className="stat-value">{formatMoney(stats.income)}</strong>
            <small className="stat-sub">все поступления семьи</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon orange">
            <Icon name="arrowUp" size={22} />
          </span>
          <div>
            <span className="stat-label">Расходы</span>
            <strong className="stat-value">{formatMoney(stats.expense)}</strong>
            <small className="stat-sub">все траты семьи</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon purple">
            <Icon name="target" size={22} />
          </span>
          <div>
            <span className="stat-label">На цели</span>
            <strong className="stat-value">{formatMoney(stats.saved)}</strong>
            <small className="stat-sub">накопления на все цели</small>
          </div>
        </article>
      </div>

      <div className="dash-grid">
        <section className="card">
          <div className="card-head">
            <h2>Последние операции</h2>
            <Link to="/app/transactions" className="link">
              Все операции
              <Icon name="arrowRight" size={15} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="empty">
              <img src={catSmall} alt="" />
              <h3>Операций пока нет</h3>
              <p>Добавьте первый доход или расход, и он появится здесь.</p>
            </div>
          ) : (
            <div className="tx-list">
              {recent.map((item) => (
                <div className="tx-row" key={item.transaction_id}>
                  <span className={`tx-icon ${item.type_id === 1 ? 'income' : 'expense'}`}>
                    <Icon name={item.type_id === 1 ? 'arrowDown' : 'arrowUp'} size={17} />
                  </span>
                  <div className="tx-main">
                    <strong>{item.category_name}</strong>
                    <small>
                      {item.account_name}
                      {item.transaction_comment ? ` · ${item.transaction_comment}` : ''}
                    </small>
                  </div>
                  <span className="tx-date">{formatDate(item.transaction_date)}</span>
                  <span className={`tx-amount ${item.type_id === 1 ? 'income' : 'expense'}`}>
                    {formatSigned(item.type_id === 1 ? item.amount : -item.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="dash-side">
          <div className="cat-tip">
            <img src={catSmall} alt="" />
            <p>{tip}</p>
          </div>

          <section className="card">
            <div className="card-head">
              <h2>Счета семьи</h2>
              <Link to="/app/accounts" className="link">
                Все счета
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>
            {accounts.length === 0 ? (
              <p className="muted-text">Активных счетов нет. Добавьте счёт на странице «Счета».</p>
            ) : (
              <div className="account-mini-list">
                {accounts.slice(0, 4).map((account) => (
                  <div className="account-mini" key={account.account_id}>
                    <span className="account-mini-icon">
                      <Icon name="wallet" size={17} />
                    </span>
                    <div>
                      <strong>{account.account_name}</strong>
                      <small>{account.currency_id}</small>
                    </div>
                    <b>{formatMoney(account.balance)}</b>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Цели семьи</h2>
              <Link to="/app/goals" className="link">
                Все цели
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>
            {goals.length === 0 ? (
              <p className="muted-text">Целей пока нет. Создайте первую на странице «Цели».</p>
            ) : (
              <div className="goal-mini-list">
                {goals.map((goal) => {
                  const percent = goalPercent(goal)
                  return (
                    <div className="goal-mini" key={goal.goal_id}>
                      <div className="goal-mini-head">
                        <strong>{goal.goal_name}</strong>
                        <span>{percent}%</span>
                      </div>
                      <div className="progress">
                        <i style={{ width: `${percent}%` }} />
                      </div>
                      <small>
                        {formatMoney(goal.saved)} из {formatMoney(goal.amount)}
                      </small>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
