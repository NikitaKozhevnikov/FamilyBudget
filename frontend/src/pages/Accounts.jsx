import { useState } from 'react'
import { useBudget } from '../context/BudgetContext'
import { useLocale } from '../context/LocaleContext'
import { addAccount, setAccountArchived, updateAccount } from '../api/db'
import { formatMoney } from '../utils/helpers'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import catSmall from '../assets/cat-small.png'

export default function Accounts() {
  const { data, reload, notify } = useBudget()
  const { t } = useLocale()
  const [modal, setModal] = useState(null)

  const active = data.accounts.filter((account) => !account.is_archived)
  const archived = data.accounts.filter((account) => account.is_archived)
  const total = active.reduce((sum, account) => sum + Number(account.balance), 0)

  async function handleArchive(account) {
    const ok = window.confirm(
      t('acc.archive_confirm', {
        name: account.account_name,
        amount: formatMoney(account.balance)
      })
    )
    if (!ok) {
      return
    }
    try {
      await setAccountArchived(account.account_id, true)
      await reload()
      notify(t('acc.archived'))
    } catch (err) {
      notify(err.message)
    }
  }

  async function handleRestore(account) {
    try {
      await setAccountArchived(account.account_id, false)
      await reload()
      notify(t('acc.restored'))
    } catch (err) {
      notify(err.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('acc.title')}</h1>
          <p>{t('acc.subtitle')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'add' })}>
          <Icon name="plus" size={18} />
          {t('acc.new')}
        </button>
      </div>

      <div className="summary-banner">
        <span className="summary-icon">
          <Icon name="wallet" size={24} />
        </span>
        <div className="summary-main">
          <span>{t('acc.on_active')}</span>
          <strong>{formatMoney(total)}</strong>
        </div>
        <div className="summary-extra">
          <span>{t('acc.active_count')}</span>
          <strong>{active.length}</strong>
        </div>
      </div>

      {active.length === 0 ? (
        <section className="card">
          <div className="empty">
            <img src={catSmall} alt="" />
            <h3>{t('acc.empty_title')}</h3>
            <p>{t('acc.empty_text')}</p>
          </div>
        </section>
      ) : (
        <div className="cards-grid">
          {active.map((account) => (
            <article className="card account-card" key={account.account_id}>
              <div className="account-top">
                <span className="account-icon">
                  <Icon name="wallet" size={22} />
                </span>
                <span className="badge">{account.currency_id}</span>
              </div>
              <h3>{account.account_name}</h3>
              <strong className="account-balance">{formatMoney(account.balance)}</strong>
              <span className="account-meta">
                {t('acc.initial', { amount: formatMoney(account.initial_balance) })}
              </span>
              <div className="goal-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setModal({ type: 'edit', account })}
                >
                  <Icon name="edit" size={15} />
                  {t('common.edit')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm danger"
                  onClick={() => handleArchive(account)}
                >
                  {t('acc.to_archive')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {archived.length > 0 && (
        <>
          <h2 className="sub-heading">{t('acc.archive_heading')}</h2>
          <p className="soft-note">{t('acc.archive_note')}</p>
          <div className="cards-grid">
            {archived.map((account) => (
              <article className="card account-card archived" key={account.account_id}>
                <div className="account-top">
                  <span className="account-icon archived">
                    <Icon name="wallet" size={22} />
                  </span>
                  <span className="badge">{t('acc.archived_badge')}</span>
                </div>
                <h3>{account.account_name}</h3>
                <strong className="account-balance">{formatMoney(account.balance)}</strong>
                <span className="account-meta">
                  {t('acc.initial', { amount: formatMoney(account.initial_balance) })}
                </span>
                <div className="goal-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleRestore(account)}
                  >
                    {t('acc.restore')}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {modal && modal.type === 'add' && (
        <AccountModal groupId={data.group.group_id} currency={data.group.currency_id} onClose={() => setModal(null)} />
      )}
      {modal && modal.type === 'edit' && (
        <AccountModal
          groupId={data.group.group_id}
          currency={data.group.currency_id}
          account={modal.account}
          onClose={() => setModal(null)}
        />
      )}
    </>
  )
}

function AccountModal({ groupId, currency, account, onClose }) {
  const { reload, notify } = useBudget()
  const { t } = useLocale()
  const editing = Boolean(account)
  const [name, setName] = useState(editing ? account.account_name : '')
  const [balance, setBalance] = useState(editing ? String(account.initial_balance) : '')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const payload = {
        account_name: name,
        initial_balance: Number(String(balance || '0').replace(',', '.'))
      }
      if (editing) {
        await updateAccount(account.account_id, payload)
      } else {
        await addAccount(groupId, payload)
      }
      await reload()
      notify(editing ? t('acc.updated') : t('acc.added'))
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={editing ? t('acc.modal_edit') : t('acc.modal_new')} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="account-name">{t('acc.name_label')}</label>
          <input
            id="account-name"
            type="text"
            maxLength="150"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('acc.name_ph')}
          />
        </div>
        <div className="field">
          <label htmlFor="account-balance">{t('acc.balance_label')}</label>
          <input
            id="account-balance"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={balance}
            onChange={(event) => setBalance(event.target.value)}
            placeholder="0"
          />
          <small className="field-hint">
            {t('acc.balance_hint', { currency })}
          </small>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn btn-primary">
            {editing ? t('common.save') : t('acc.create')}
          </button>
        </div>
      </form>
    </Modal>
  )
}