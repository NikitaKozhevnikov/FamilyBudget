import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { useLocale } from '../context/LocaleContext'
import { addMember, removeMember } from '../api/db'
import { formatMoney, getStats, initials } from '../utils/helpers'
import Icon from '../components/Icon'
import Modal from '../components/Modal'

export default function Family() {
  const { session } = useAuth()
  const { data, reload, notify } = useBudget()
  const { t } = useLocale()
  const [adding, setAdding] = useState(false)
  const stats = getStats(data)
  const isOwner = Boolean(session.member.is_owner)

  async function handleRemove(member) {
    const ok = window.confirm(
      t('fam.remove_confirm', { name: member.user_name, group: data.group.group_name })
    )
    if (!ok) {
      return
    }
    try {
      await removeMember(data.group.group_id, member.user_id)
      await reload()
      notify(t('fam.removed'))
    } catch (err) {
      notify(err.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('fam.title')}</h1>
          <p>
            {t('fam.subtitle', { group: data.group.group_name })}{' '}
            {isOwner ? t('fam.owner_note') : t('fam.member_note')}
          </p>
        </div>
        {isOwner ? (
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
            <Icon name="plus" size={18} />
            {t('fam.add')}
          </button>
        ) : (
          <span className="badge">{t('fam.you_badge')}</span>
        )}
      </div>

      <section className="card group-card">
        <div className="group-head">
          <span className="group-icon">
            <Icon name="users" size={26} />
          </span>
          <div className="group-title">
            <h2>{data.group.group_name}</h2>
            <p>{t('fam.group_note')}</p>
          </div>
        </div>
        <div className="group-stats">
          <div>
            <span>{t('fam.members')}</span>
            <strong>{data.members.length}</strong>
          </div>
          <div>
            <span>{t('tx.title')}</span>
            <strong>{data.transactions.length}</strong>
          </div>
          <div>
            <span>{t('fam.goals')}</span>
            <strong>{data.goals.length}</strong>
          </div>
          <div>
            <span>{t('fam.saved')}</span>
            <strong>{formatMoney(stats.saved)}</strong>
          </div>
        </div>
      </section>

      <h2 className="sub-heading">{t('fam.members_heading')}</h2>
      <div className="members-grid">
        {data.members.map((member) => {
          const isSelf = member.user_id === session.user.user_id
          return (
            <article className={`member-card ${isSelf ? 'self' : ''}`} key={member.user_id}>
              <span className="avatar avatar-lg">{initials(member.user_name)}</span>
              <div className="member-info">
                <strong>
                  {member.user_name}
                  {member.is_owner && <span className="owner-badge">{t('fam.owner')}</span>}
                  {isSelf && <span className="you-label">{t('fam.is_you')}</span>}
                </strong>
                <small>{member.email}</small>
                <small>{t('fam.login', { login: member.login })}</small>
              </div>
              {isOwner && !isSelf && !member.is_owner && (
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => handleRemove(member)}
                  title={t('fam.remove_aria')}
                  aria-label={t('fam.remove_aria')}
                >
                  <Icon name="trash" size={17} />
                </button>
              )}
            </article>
          )
        })}
      </div>

      <p className="soft-note">
        {isOwner ? t('fam.owner_note_long') : t('fam.member_note_long')}
      </p>

      {adding && <AddMemberModal onClose={() => setAdding(false)} />}
    </>
  )
}

function AddMemberModal({ onClose }) {
  const { data, reload, notify } = useBudget()
  const { t } = useLocale()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const result = await addMember(data.group.group_id, {
        user_name: name,
        email
      })
      await reload()
      notify(t('fam.added_toast', { login: result.user.login, password: result.password }))
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={t('fam.modal_new')} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="member-name">{t('fam.name_label')}</label>
          <input
            id="member-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('fam.name_ph')}
          />
        </div>
        <div className="field">
          <label htmlFor="member-email">{t('fam.email_label')}</label>
          <input
            id="member-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t('fam.email_ph')}
          />
        </div>
        <p className="form-note">{t('fam.auto_note')}</p>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn btn-primary">
            {t('fam.add_submit')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
