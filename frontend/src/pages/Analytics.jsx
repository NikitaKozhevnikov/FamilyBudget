import { useState } from 'react'
import { useBudget } from '../context/BudgetContext'
import { categoryBreakdown, formatMoney, formatPercent, monthStartISO } from '../utils/helpers'
import Icon from '../components/Icon'
import catSmall from '../assets/cat-small.png'

export default function Analytics() {
  const { data } = useBudget()
  const [period, setPeriod] = useState('month')
  const [typeId, setTypeId] = useState(2)

  const isMonth = period === 'month'
  const transactions = isMonth
    ? data.transactions.filter((item) => item.transaction_date >= monthStartISO())
    : data.transactions

  let income = 0
  let expense = 0
  transactions.forEach((item) => {
    if (item.type_id === 1) {
      income += Number(item.amount)
    } else {
      expense += Number(item.amount)
    }
  })
  const balance = Math.round((income - expense) * 100) / 100

  const breakdown = categoryBreakdown(transactions, typeId)
  const top = breakdown.items[0]
  const periodText = isMonth ? 'за текущий месяц' : 'за всё время'
  const typeText = typeId === 1 ? 'доходов' : 'расходов'

  let tip = `Мяу! ${isMonth ? 'За текущий месяц' : 'За всё время'} ${typeText} пока нет. ${
    isMonth ? 'Попробуйте выбрать другой период.' : 'Добавьте операции, и здесь появится разбор по категориям.'
  }`
  if (top) {
    tip =
      typeId === 2
        ? `Мяу! Главная статья расходов ${periodText} — «${top.name}»: ${formatMoney(top.amount)} (${formatPercent(top.percent)}).`
        : `Мяу! Главный источник доходов ${periodText} — «${top.name}»: ${formatMoney(top.amount)} (${formatPercent(top.percent)}).`
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Аналитика</h1>
          <p>Доходы, расходы и распределение денег по категориям за выбранный период.</p>
        </div>
        <div className="period-picker">
          <label htmlFor="analytics-period">Период</label>
          <select id="analytics-period" value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="month">Текущий месяц</option>
            <option value="all">За всё время</option>
          </select>
        </div>
      </div>

      <div className="stats-grid stats-grid-3">
        <article className="stat-card">
          <span className="stat-icon blue">
            <Icon name="arrowDown" size={22} />
          </span>
          <div>
            <span className="stat-label">Доходы</span>
            <strong className="stat-value">{formatMoney(income)}</strong>
            <small className="stat-sub">{periodText}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon orange">
            <Icon name="arrowUp" size={22} />
          </span>
          <div>
            <span className="stat-label">Расходы</span>
            <strong className="stat-value">{formatMoney(expense)}</strong>
            <small className="stat-sub">{periodText}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon green">
            <Icon name="wallet" size={22} />
          </span>
          <div>
            <span className="stat-label">Баланс</span>
            <strong className={balance < 0 ? 'stat-value negative' : 'stat-value'}>
              {formatMoney(balance)}
            </strong>
            <small className="stat-sub">доходы минус расходы</small>
          </div>
        </article>
      </div>

      <div className="cat-tip analytics-tip">
        <img src={catSmall} alt="" />
        <p>{tip}</p>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>{typeId === 1 ? 'Доходы по категориям' : 'Расходы по категориям'}</h2>
          <div className="type-toggle small">
            <button
              type="button"
              className={typeId === 2 ? 'active expense' : ''}
              onClick={() => setTypeId(2)}
            >
              Расходы
            </button>
            <button
              type="button"
              className={typeId === 1 ? 'active income' : ''}
              onClick={() => setTypeId(1)}
            >
              Доходы
            </button>
          </div>
        </div>

        {breakdown.items.length === 0 ? (
          <div className="empty">
            <img src={catSmall} alt="" />
            <h3>{isMonth ? 'За текущий месяц данных нет' : 'Данных пока нет'}</h3>
            <p>
              {typeId === 1
                ? 'Добавьте доход, и он появится в списке категорий.'
                : 'Добавьте расход, и он появится в списке категорий.'}
            </p>
          </div>
        ) : (
          <div className="breakdown-list">
            {breakdown.items.map((item) => (
              <div className="breakdown-row" key={item.category_id}>
                <div className="breakdown-head">
                  <span className="cat-cell">
                    <i className="dot" style={{ background: item.color }} />
                    {item.name}
                  </span>
                  <strong>{formatMoney(item.amount)}</strong>
                </div>
                <div className="breakdown-bar">
                  <i
                    style={{
                      width: `${Math.max(3, item.percent)}%`,
                      background: item.color
                    }}
                  />
                </div>
                <div className="breakdown-meta">
                  <span>Операций: {item.count}</span>
                  <span>{formatPercent(item.percent)} от всех {typeText}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
