import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { addGoal, contributeToGoal, deleteGoal } from '../api/db'
import { formatDate, formatMoney, formatSigned, getStats, goalPercent, todayISO } from '../utils/helpers'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import catSmall from '../assets/cat-small.png'

export default function Goals() {
  const { data, reload, notify } = useBudget()
  const [modal, setModal] = useState(null)
  const stats = getStats(data)
  const recentContributions = [...data.contributions]
    .sort((a, b) => (a.time_of_contribution < b.time_of_contribution ? 1 : -1))
    .slice(0, 6)

  function handleDelete(goal) {
    const text =
      Number(goal.saved) > 0
        ? `Удалить цель «${goal.goal_name}»? Накопленные ${formatMoney(goal.saved)} вернутся на счёт, с которого пополняли цель.`
        : `Удалить цель «${goal.goal_name}»?`
    if (!window.confirm(text)) {
      return
    }
    deleteGoal(goal.goal_id)
    reload()
    notify(
      Number(goal.saved) > 0
        ? `Цель удалена, ${formatMoney(goal.saved)} снова на счетах`
        : 'Цель удалена'
    )
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Цели семьи</h1>
          <p>Создавайте общие цели и пополняйте их с активных счетов семьи.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'add' })}>
          <Icon name="plus" size={18} />
          Новая цель
        </button>
      </div>

      <div className="summary-banner">
        <span className="summary-icon">
          <Icon name="target" size={24} />
        </span>
        <div className="summary-main">
          <span>Накоплено на цели</span>
          <strong>{formatMoney(stats.saved)}</strong>
        </div>
        <div className="summary-extra">
          <span>Свободно на активных счетах</span>
          <strong>{formatMoney(stats.free)}</strong>
        </div>
      </div>

      {data.goals.length === 0 ? (
        <section className="card">
          <div className="empty">
            <img src={catSmall} alt="" />
            <h3>Целей пока нет</h3>
            <p>Нажмите «Новая цель», укажите название и нужную сумму.</p>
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
                    {done ? 'Цель достигнута' : `${percent}%`}
                  </span>
                </div>
                <h3>{goal.goal_name}</h3>
                {goal.goal_comment && <p className="goal-comment">{goal.goal_comment}</p>}
                <div className="goal-amounts">
                  <strong>{formatMoney(goal.saved)}</strong>
                  <span>из {formatMoney(goal.amount)}</span>
                </div>
                <div className="progress">
                  <i style={{ width: `${percent}%` }} />
                </div>
                <div className="goal-meta">
                  {done ? 'Все деньги накоплены' : `Осталось ${formatMoney(left)}`}
                  {goal.planned_date_of_finish ? ` · до ${formatDate(goal.planned_date_of_finish)}` : ''}
                </div>
                <div className="goal-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={done}
                    onClick={() => setModal({ type: 'contribute', goal })}
                  >
                    <Icon name="plus" size={15} />
                    {done ? 'Готово' : 'Пополнить'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm danger"
                    onClick={() => handleDelete(goal)}
                  >
                    <Icon name="trash" size={15} />
                    Удалить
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
            <h2>Пополнения целей</h2>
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
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [deadline, setDeadline] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      addGoal(groupId, session.user.user_id, {
        goal_name: name,
        goal_comment: comment,
        planned_date_of_finish: deadline,
        amount: Number(String(amount).replace(',', '.'))
      })
      reload()
      notify('Цель добавлена')
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title="Новая цель" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="goal-name">Название цели</label>
          <input
            id="goal-name"
            type="text"
            maxLength="50"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Например, Отпуск на море"
          />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="goal-target">Нужная сумма, ₽</label>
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
            <label htmlFor="goal-deadline">Срок сдачи</label>
            <input
              id="goal-deadline"
              type="date"
              min={todayISO()}
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
            <small className="field-hint">Можно не указывать</small>
          </div>
        </div>
        <div className="field">
          <label htmlFor="goal-comment">Комментарий</label>
          <input
            id="goal-comment"
            type="text"
            maxLength="120"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Например, поездка в июне"
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary">
            Создать цель
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ContributeModal({ goal, onClose }) {
  const { data, reload, notify } = useBudget()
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

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const value = Number(String(amount).replace(',', '.'))
      contributeToGoal(goal.goal_id, Number(accountId), value)
      reload()
      notify(Number(goal.saved) + value >= Number(goal.amount) ? 'Ура, цель достигнута!' : 'Цель пополнена')
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title="Пополнить цель" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="contribute-info">
          <strong>{goal.goal_name}</strong>
          <span>Осталось накопить: {formatMoney(left)}</span>
          <span>
            {selected
              ? `На счёте «${selected.account_name}»: ${formatMoney(available)}`
              : 'Нет активных счетов для пополнения'}
          </span>
        </div>
        <div className="field">
          <label htmlFor="goal-account">С какого счёта</label>
          <select
            id="goal-account"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
          >
            <option value="">Выберите счёт</option>
            {accounts.map((account) => (
              <option key={account.account_id} value={account.account_id}>
                {account.account_name} — {formatMoney(account.balance)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="goal-contribution">Сумма пополнения, ₽</label>
          <input
            id="goal-contribution"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Например, 5000"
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
              Внести {formatMoney(maxNow)}
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary">
            Пополнить
          </button>
        </div>
      </form>
    </Modal>
  )
}
