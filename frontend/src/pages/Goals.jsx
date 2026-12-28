import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { useLocale } from '../context/LocaleContext'
import { addGoal, contributeToGoal, deleteGoal } from '../api/db'
import { formatDate, formatMoney, formatSigned, getStats, goalPercent, todayISO } from '../utils/helpers'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import catSmall from '../assets/cat-small.png'

export default function Goals() {
  const { data, reload, notify } = useBudget()
  const { t } = useLocale()
  const [modal, setModal] = useState(null)
  const stats = getStats(data)
  const recentContributions = [...data.contributions]
    .sort((a, b) => (a.time_of_contribution < b.time_of_contribution ? 1 : -1))
    .slice(0, 6)

  function lastContributionDate(goalId) {
    const dates = data.contributions
      .filter((item) => item.goal_id === goalId)
      .map((item) => String(item.time_of_contribution).slice(0, 10))
      .sort()
    return dates[dates.length - 1] || todayISO()
  }

  async function handleDelete(goal) {
    const text =
      Number(goal.saved) > 0
        ? t('goal.delete_confirm_with', {
            name: goal.goal_name,
            amount: formatMoney(goal.saved)
          })
        : t('goal.delete_confirm', { name: goal.goal_name })
    if (!window.confirm(text)) {
      return
    }
    try {
      await deleteGoal(goal.goal_id)
      await reload()
      notify(
        Number(goal.saved) > 0
          ? t('goal.deleted_returned', { amount: formatMoney(goal.saved) })
          : t('goal.deleted')
      )
    } catch (err) {
      notify(err.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('goal.title')}</h1>
          <p>{t('goal.subtitle')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'add' })}>
          <Icon name="plus" size={18} />
          {t('goal.new')}
        </button>
      </div>

      <div className="summary-banner">
        <span className="summary-icon">
          <Icon name="target" size={24} />
        </span>
        <div className="summary-main">
          <span>{t('goal.saved_label')}</span>
          <strong>{formatMoney(stats.saved)}</strong>
        </div>
        <div className="summary-extra">
          <span>{t('goal.free_label')}</span>
          <strong>{formatMoney(stats.free)}</strong>
        </div>
      </div>

      {data.goals.length === 0 ? (
        <section className="card">
          <div className="empty">
            <img src={catSmall} alt="" />
            <h3>{t('goal.empty_title')}</h3>
            <p>{t('goal.empty_text')}</p>
          </div>
        </section>
      ) : (
        <div className="cards-grid">
          {data.goals.map((goal) => {
            const percent = goalPercent(goal)
            const done = Number(goal.saved) >= Number(goal.amount)
            const left = Math.max(0, Number(goal.amount) - Number(goal.saved))
            return (
              <article className="card goal-card" key={goal.goal_id}>
                <div className="goal-top">
                  <span className="goal-icon">
                    <Icon name="target" size={21} />
                  </span>
                  <span className={done ? 'badge badge-green' : 'badge'}>
                    {done ? t('goal.done_badge') : `${percent}%`}
                  </span>
                </div>
                <h3>{goal.goal_name}</h3>
                {goal.goal_comment && <p className="goal-comment">{goal.goal_comment}</p>}
                <div className="goal-amounts">
                  <strong>{formatMoney(goal.saved)}</strong>
                  <span>{t('goal.of', { amount: formatMoney(goal.amount) })}</span>
                </div>
                <div className="progress">
                  <i style={{ width: `${percent}%` }} />
                </div>
                <div className="goal-meta">
                  {done ? t('goal.all_saved') : t('goal.left', { amount: formatMoney(left) })}
                  {done
                    ? t('goal.finished_on', {
                        date: formatDate(
                          goal.actual_date_of_finish || lastContributionDate(goal.goal_id)
                        )
                      })
                    : goal.planned_date_of_finish
                      ? t('goal.until', { date: formatDate(goal.planned_date_of_finish) })
                      : ''}
                </div>
                <div className="goal-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={done}
                    onClick={() => setModal({ type: 'contribute', goal })}
                  >
                    <Icon name="plus" size={15} />
                    {done ? t('goal.done_btn') : t('goal.contribute')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm danger"
                    onClick={() => handleDelete(goal)}
                  >
                    <Icon name="trash" size={15} />
                    {t('common.delete')}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {recentContributions.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>{t('goal.contributions')}</h2>
          </div>
          <div className="tx-list">
            {recentContributions.map((item) => (
              <div className="tx-row" key={item.goal_contribution_id}>
                <span className="tx-icon income">
                  <Icon name="target" size={17} />
                </span>
                <div className="tx-main">
                  <strong>{item.goal_name}</strong>
                  <small>
                    {item.member_name} · {item.account_name}
                  </small>
                </div>
                <span className="tx-date">{formatDate(String(item.time_of_contribution).slice(0, 10))}</span>
                <span className="tx-amount income">{formatSigned(item.amount)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {modal && modal.type === 'add' && (
        <AddGoalModal groupId={data.group.group_id} onClose={() => setModal(null)} />
      )}
      {modal && modal.type === 'contribute' && (
        <ContributeModal goal={modal.goal} onClose={() => setModal(null)} />
      )}
    </>
  )
}

function AddGoalModal({ groupId, onClose }) {
  const { session } = useAuth()
  const { reload, notify } = useBudget()
  const { t } = useLocale()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [deadline, setDeadline] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      await addGoal(groupId, session.user.user_id, {
        goal_name: name,
        goal_comment: comment,
        planned_date_of_finish: deadline,
        amount: Number(String(amount).replace(',', '.'))
      })
      await reload()
      notify(t('goal.added'))
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={t('goal.modal_new')} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="goal-name">{t('goal.name_label')}</label>
          <input
            id="goal-name"
            type="text"
            maxLength="50"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('goal.name_ph')}
          />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="goal-target">{t('goal.target_label')}</label>
            <input
              id="goal-target"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="120000"
            />
          </div>
          <div className="field">
            <label htmlFor="goal-deadline">{t('goal.deadline_label')}</label>
            <input
              id="goal-deadline"
              type="date"
              min={todayISO()}
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
            <small className="field-hint">{t('goal.deadline_hint')}</small>
          </div>
        </div>
        <div className="field">
          <label htmlFor="goal-comment">{t('goal.comment_label')}</label>
          <input
            id="goal-comment"
            type="text"
            maxLength="120"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder={t('goal.comment_ph')}
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn btn-primary">
            {t('goal.create')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ContributeModal({ goal, onClose }) {
  const { data, reload, notify } = useBudget()
  const { t } = useLocale()
  const accounts = data.accounts.filter((account) => !account.is_archived)
  const [accountId, setAccountId] = useState(() => {
    const withMoney = accounts.find((account) => Number(account.balance) > 0)
    const selected = withMoney || accounts[0]
    return selected ? String(selected.account_id) : ''
  })
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  const left = Math.max(0, Number(goal.amount) - Number(goal.saved))
  const selected = accounts.find((account) => account.account_id === Number(accountId))
  const available = selected ? Math.max(0, Number(selected.balance)) : 0
  const maxNow = Math.round(Math.min(left, available) * 100) / 100

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const value = Number(String(amount).replace(',', '.'))
      await contributeToGoal(goal.goal_id, Number(accountId), value)
      await  reload()
      notify(Number(goal.saved) + value >= Number(goal.amount) ? t('goal.hooray') : t('goal.funded'))
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={t('goal.modal_contribute')} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="contribute-info">
          <strong>{goal.goal_name}</strong>
          <span>{t('goal.to_collect', { amount: formatMoney(left) })}</span>
          <span>
            {selected
              ? t('goal.on_account', {
                  name: selected.account_name,
                  amount: formatMoney(available)
                })
              : t('goal.no_active_accounts')}
          </span>
        </div>
        <div className="field">
          <label htmlFor="goal-account">{t('goal.from_account')}</label>
          <select
            id="goal-account"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
          >
            <option value="">{t('tx.choose_account')}</option>
            {accounts.map((account) => (
              <option key={account.account_id} value={account.account_id}>
                {account.account_name} — {formatMoney(account.balance)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="goal-contribution">{t('goal.amount_label')}</label>
          <input
            id="goal-contribution"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder={t('goal.amount_ph')}
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-foot">
          {maxNow > 0 && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setAmount(String(maxNow))}
            >
              {t('goal.deposit', { amount: formatMoney(maxNow) })}
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn btn-primary">
            {t('goal.contribute')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
