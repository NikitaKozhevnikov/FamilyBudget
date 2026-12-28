import { useState } from 'react'
import { useBudget } from '../context/BudgetContext'
import { useLocale } from '../context/LocaleContext'
import {
  categoryBreakdown,
  formatMoney,
  formatPercent,
  monthBuckets,
  monthLabel,
  monthStartISO
} from '../utils/helpers'
import Icon from '../components/Icon'
import DonutChart from '../components/charts/DonutChart'
import BarChart from '../components/charts/BarChart'
import catSmall from '../assets/cat-small.png'

export default function Analytics() {
  const { data } = useBudget()
  const { t } = useLocale()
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
  const periodText = isMonth ? t('an.period_month_text') : t('an.period_all_text')
  const typeText = typeId === 1 ? t('an.type_income') : t('an.type_expense')

  let tip = isMonth
    ? t('an.tip_none_month', { type: typeText })
    : t('an.tip_none_all', { type: typeText })
  if (top) {
    tip =
      typeId === 2
        ? t('an.tip_top_expense', {
            period: periodText,
            name: top.name,
            amount: formatMoney(top.amount),
            percent: formatPercent(top.percent)
          })
        : t('an.tip_top_income', {
            period: periodText,
            name: top.name,
            amount: formatMoney(top.amount),
            percent: formatPercent(top.percent)
          })
  }

  const donutData = breakdown.items.map((item) => ({
    key: String(item.category_id),
    label: item.name,
    value: item.amount,
    color: item.color
  }))

  const buckets = monthBuckets(data.transactions, 6)
  const barData = buckets.map((bucket) => ({
    key: bucket.key,
    label: monthLabel(bucket.date),
    income: bucket.income,
    expense: bucket.expense
  }))
  const hasBars = buckets.some((bucket) => bucket.income > 0 || bucket.expense > 0)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('an.title')}</h1>
          <p>{t('an.subtitle')}</p>
        </div>
        <div className="period-picker">
          <label htmlFor="analytics-period">{t('an.period')}</label>
          <select id="analytics-period" value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="month">{t('an.period_month')}</option>
            <option value="all">{t('an.period_all')}</option>
          </select>
        </div>
      </div>

      <div className="stats-grid stats-grid-3">
        <article className="stat-card">
          <span className="stat-icon blue">
            <Icon name="arrowDown" size={22} />
          </span>
          <div>
            <span className="stat-label">{t('common.income')}</span>
            <strong className="stat-value">{formatMoney(income)}</strong>
            <small className="stat-sub">{periodText}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon orange">
            <Icon name="arrowUp" size={22} />
          </span>
          <div>
            <span className="stat-label">{t('common.expense')}</span>
            <strong className="stat-value">{formatMoney(expense)}</strong>
            <small className="stat-sub">{periodText}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon green">
            <Icon name="wallet" size={22} />
          </span>
          <div>
            <span className="stat-label">{t('an.balance')}</span>
            <strong className={balance < 0 ? 'stat-value negative' : 'stat-value'}>
              {formatMoney(balance)}
            </strong>
            <small className="stat-sub">{t('an.balance_sub')}</small>
          </div>
        </article>
      </div>

      <div className="cat-tip analytics-tip">
        <img src={catSmall} alt="" />
        <p>{tip}</p>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>
            {typeId === 1 ? t('an.by_categories_income') : t('an.by_categories_expense')}
          </h2>
          <div className="type-toggle small">
            <button
              type="button"
              className={typeId === 2 ? 'active expense' : ''}
              onClick={() => setTypeId(2)}
            >
              {t('common.expense')}
            </button>
            <button
              type="button"
              className={typeId === 1 ? 'active income' : ''}
              onClick={() => setTypeId(1)}
            >
              {t('common.income')}
            </button>
          </div>
        </div>

        {breakdown.items.length === 0 ? (
          <div className="empty">
            <img src={catSmall} alt="" />
            <h3>{isMonth ? t('an.empty_month') : t('an.empty_all')}</h3>
            <p>{typeId === 1 ? t('an.empty_income') : t('an.empty_expense')}</p>
          </div>
        ) : (
          <DonutChart data={donutData} formatValue={formatMoney} centerLabel={typeText} />
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>{t('an.monthly_title')}</h2>
            <p className="card-sub">{t('an.monthly_sub')}</p>
          </div>
        </div>
        {hasBars ? (
          <BarChart
            data={barData}
            formatValue={formatMoney}
            legendIncome={t('common.income')}
            legendExpense={t('common.expense')}
          />
        ) : (
          <p className="muted-text">{t('dash.chart_empty')}</p>
        )}
      </section>
    </>
  )
}
