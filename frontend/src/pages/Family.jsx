import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { addMember, removeMember } from '../api/db'
import { formatMoney, getStats, initials } from '../utils/helpers'
import Icon from '../components/Icon'
import Modal from '../components/Modal'

export default function Family() {
  const { session } = useAuth()
  const { data, reload, notify } = useBudget()
  const [adding, setAdding] = useState(false)
  const stats = getStats(data)
  const isOwner = Boolean(session.member.is_owner)

  function handleRemove(member) {
    const ok = window.confirm(
      `Удалить ${member.user_name} из семьи «${data.group.group_name}»? Операции участника останутся в истории.`
    )
    if (!ok) {
      return
    }
    try {
      removeMember(data.group.group_id, member.user_id)
      reload()
      notify('Участник удалён из семьи')
    } catch (err) {
      notify(err.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Семья</h1>
          <p>
            Участники семьи «{data.group.group_name}».{' '}
            {isOwner
              ? 'Здесь можно добавить нового человека или удалить его из семьи.'
              : 'Управлять составом семьи может только владелец.'}
          </p>
        </div>
        {isOwner ? (
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
            <Icon name="plus" size={18} />
            Добавить участника
          </button>
        ) : (
          <span className="badge">Вы участник семьи</span>
        )}
      </div>

      <section className="card group-card">
        <div className="group-head">
          <span className="group-icon">
            <Icon name="users" size={26} />
          </span>
          <div className="group-title">
            <h2>{data.group.group_name}</h2>
            <p>Общий бюджет семьи: все участники видят одни и те же операции, цели и аналитику.</p>
          </div>
        </div>
        <div className="group-stats">
          <div>
            <span>Участники</span>
            <strong>{data.members.length}</strong>
          </div>
          <div>
            <span>Операции</span>
            <strong>{data.transactions.length}</strong>
          </div>
          <div>
            <span>Цели</span>
            <strong>{data.goals.length}</strong>
          </div>
          <div>
            <span>Накоплено на цели</span>
            <strong>{formatMoney(stats.saved)}</strong>
          </div>
        </div>
      </section>

      <h2 className="sub-heading">Участники семьи</h2>
      <div className="members-grid">
        {data.members.map((member) => {
          const isSelf = member.user_id === session.user.user_id
          return (
            <article className={`member-card ${isSelf ? 'self' : ''}`} key={member.user_id}>
              <span className="avatar avatar-lg">{initials(member.user_name)}</span>
              <div className="member-info">
                <strong>
                  {member.user_name}
                  {member.is_owner && <span className="owner-badge">Владелец</span>}
                  {isSelf && <span className="you-label">это вы</span>}
                </strong>
                <small>{member.email}</small>
                <small>Логин: {member.login}</small>
              </div>
              {isOwner && !isSelf && !member.is_owner && (
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => handleRemove(member)}
                  title="Удалить из семьи"
                  aria-label="Удалить из семьи"
                >
                  <Icon name="trash" size={17} />
                </button>
              )}
            </article>
          )
        })}
      </div>

      <p className="soft-note">
        {isOwner
          ? 'Добавлять и удалять участников может владелец семьи. Если удалить участника, он больше не сможет входить в бюджет этой семьи, а добавленные им операции останутся в истории.'
          : 'Добавлять и удалять участников может только владелец семьи. Вы можете вести операции, счета и цели наравне со всеми.'}
      </p>

      {adding && <AddMemberModal onClose={() => setAdding(false)} />}
    </>
  )
}

function AddMemberModal({ onClose }) {
  const { data, reload, notify } = useBudget()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const result = addMember(data.group.group_id, {
        user_name: name,
        email
      })
      reload()
      notify(`Участник добавлен. Логин: ${result.user.login}, пароль: ${result.password}`)
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title="Новый участник" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="member-name">Имя и фамилия</label>
          <input
            id="member-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Например, Иван Петров"
          />
        </div>
        <div className="field">
          <label htmlFor="member-email">Email</label>
          <input
            id="member-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ivan@mail.ru"
          />
        </div>
        <p className="form-note">
          Если аккаунта с таким email ещё нет, он создастся автоматически с паролем 123456. Логин
          появится в сообщении после добавления.
        </p>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary">
            Добавить участника
          </button>
        </div>
      </form>
    </Modal>
  )
}
