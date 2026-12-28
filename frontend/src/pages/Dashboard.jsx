import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { useLocale } from '../context/LocaleContext'
import {
  categoryBreakdown,
  formatDate,
  formatMoney,
  formatSigned,
  getStats,
  goalPercent,
  monthBuckets,
  monthLabel
} from '../utils/helpers'
import Icon from '../components/Icon'
import LineChart from '../components/charts/LineChart'
import catSmall from '../assets/cat-small.png'

export default function Dashboard() {
  const { session } = useAuth()
  const { data } = useBudget()
  const { t } = useLocale()
  const stats = getStats(data)
  const recent = data.transactions.slice(0, 5)
  const goals = data.goals.slice(0, 3)
  const accounts = data.accounts.filter((account) => !account.is_archived)

  const expenseBreakdown = categoryBreakdown(data.transactions, 2)
  const topExpense = expenseBreakdown.items[0]

  let tip = t('dash.tip_empty')
  if (topExpense) {
    tip = t('dash.tip_top', { name: topExpense.name, amount: formatMoney(topExpense.amount) })
  } else if (stats.income > 0) {
    tip = t('dash.tip_income_only')
  }

  const buckets = monthBuckets(data.transactions, 6)
  const chartPoints = buckets.map((bucket) => ({
    key: bucket.key,
    label: monthLabel(bucket.date),
    value: Math.round((bucket.income - bucket.expense) * 100) / 100
  }))
  const hasChart = buckets.some((bucket) => bucket.income > 0 || bucket.expense > 0)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('dash.greeting', { name: session.user.user_name.split(' ')[0] })}</h1>
          <p>{t('dash.subtitle', { group: data.group.group_name })}</p>
        </div>
        <Link to="/app/transactions?add=1" className="btn btn-primary">
          <Icon name="plus" size={18} />
          {t('tx.add')}
        </Link>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <span className="stat-icon green">
            <Icon name="wallet" size={22} />
          </span>
          <div>
            <span className="stat-label">{t('dash.free')}</span>
            <strong className="stat-value">{formatMoney(stats.free)}</strong>
            <small className="stat-sub">{t('dash.free_sub')}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon blue">
            <Icon name="arrowDown" size={22} />
          </span>
          <div>
            <span className="stat-label">{t('common.income')}</span>
            <strong className="stat-value">{formatMoney(stats.income)}</strong>
            <small className="stat-sub">{t('dash.income_sub')}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon orange">
            <Icon name="arrowUp" size={22} />
          </span>
          <div>
            <span className="stat-label">{t('common.expense')}</span>
            <strong className="stat-value">{formatMoney(stats.expense)}</strong>
            <small className="stat-sub">{t('dash.expense_sub')}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon purple">
            <Icon name="target" size={22} />
          </span>
          <div>
            <span className="stat-label">{t('dash.on_goals')}</span>
            <strong className="stat-value">{formatMoney(stats.saved)}</strong>
            <small className="stat-sub">{t('dash.saved_sub')}</small>
          </div>
        </article>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>{t('dash.chart_title')}</h2>
            <p className="card-sub">{t('dash.chart_sub')}</p>
          </div>
        </div>
        {hasChart ? (
          <LineChart points={chartPoints} formatValue={formatMoney} readoutLabel={t('an.balance')} />
        ) : (
          <p className="muted-text">{t('dash.chart_empty')}</p>
        )}
      </section>

      <div className="dash-grid">
        <section className="card">
          <div className="card-head">
            <h2>{t('dash.recent')}</h2>
            <Link to="/app/transactions" className="link">
              {t('dash.all_tx')}
              <Icon name="arrowRight" size={15} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="empty">
              <img src={catSmall} alt="" />
              <h3>{t('tx.empty_title')}</h3>
              <p>{t('tx.empty_text')}</p>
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
              <h2>{t('dash.accounts')}</h2>
              <Link to="/app/accounts" className="link">
                {t('dash.all_accounts')}
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>
            {accounts.length === 0 ? (
              <p className="muted-text">{t('dash.accounts_empty')}</p>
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
              <h2>{t('dash.goals')}</h2>
              <Link to="/app/goals" className="link">
                {t('dash.all_goals')}
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>
            {goals.length === 0 ? (
              <p className="muted-text">{t('dash.goals_empty')}</p>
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
                        {formatMoney(goal.saved)} {t('goal.of', { amount: formatMoney(goal.amount) })}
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
