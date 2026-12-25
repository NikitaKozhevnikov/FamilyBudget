import { useState } from 'react'
import { useBudget } from '../context/BudgetContext'
import { addAccount, setAccountArchived, updateAccount } from '../api/db'
import { formatMoney } from '../utils/helpers'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import catSmall from '../assets/cat-small.png'

export default function Accounts() {
  const { data, reload, notify } = useBudget()
  const [modal, setModal] = useState(null)

  const active = data.accounts.filter((account) => !account.is_archived)
  const archived = data.accounts.filter((account) => account.is_archived)
  const total = active.reduce((sum, account) => sum + Number(account.balance), 0)

  function handleArchive(account) {
    const ok = window.confirm(
      `Убрать счёт «${account.account_name}» в архив? Операции и остаток ${formatMoney(account.balance)} сохранятся, но счёт нельзя будет выбирать в новых операциях.`
    )
    if (!ok) {
      return
    }
    try {
      setAccountArchived(account.account_id, true)
      reload()
      notify('Счёт перенесён в архив')
    } catch (err) {
      notify(err.message)
    }
  }

  function handleRestore(account) {
    try {
      setAccountArchived(account.account_id, false)
      reload()
      notify('Счёт снова активен')
    } catch (err) {
      notify(err.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Счета семьи</h1>
          <p>Карты, вклады и наличные, с которых семья тратит и на которые получает деньги.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'add' })}>
          <Icon name="plus" size={18} />
          Новый счёт
        </button>
      </div>

      <div className="summary-banner">
        <span className="summary-icon">
          <Icon name="wallet" size={24} />
        </span>
        <div className="summary-main">
          <span>На активных счетах</span>
          <strong>{formatMoney(total)}</strong>
        </div>
        <div className="summary-extra">
          <span>Активных счетов</span>
          <strong>{active.length}</strong>
        </div>
      </div>

      {active.length === 0 ? (
        <section className="card">
          <div className="empty">
            <img src={catSmall} alt="" />
            <h3>Активных счетов нет</h3>
            <p>Создайте счёт, чтобы добавлять операции и пополнять цели.</p>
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
                Начальный остаток: {formatMoney(account.initial_balance)}
              </span>
              <div className="goal-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setModal({ type: 'edit', account })}
                >
                  <Icon name="edit" size={15} />
                  Изменить
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm danger"
                  onClick={() => handleArchive(account)}
                >
                  В архив
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {archived.length > 0 && (
        <>
          <h2 className="sub-heading">Архив</h2>
          <p className="soft-note">
            Архивные счета не участвуют в новых операциях, но их остаток и история сохраняются.
          </p>
          <div className="cards-grid">
            {archived.map((account) => (
              <article className="card account-card archived" key={account.account_id}>
                <div className="account-top">
                  <span className="account-icon archived">
                    <Icon name="wallet" size={22} />
                  </span>
                  <span className="badge">Архив</span>
                </div>
                <h3>{account.account_name}</h3>
                <strong className="account-balance">{formatMoney(account.balance)}</strong>
                <span className="account-meta">
                  Начальный остаток: {formatMoney(account.initial_balance)}
                </span>
                <div className="goal-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleRestore(account)}
                  >
                    Вернуть в работу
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
  const editing = Boolean(account)
  const [name, setName] = useState(editing ? account.account_name : '')
  const [balance, setBalance] = useState(editing ? String(account.initial_balance) : '')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const payload = {
        account_name: name,
        initial_balance: Number(String(balance || '0').replace(',', '.'))
      }
      if (editing) {
        updateAccount(account.account_id, payload)
      } else {
        addAccount(groupId, payload)
      }
      reload()
      notify(editing ? 'Счёт изменён' : 'Счёт добавлен')
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={editing ? 'Изменить счёт' : 'Новый счёт'} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="account-name">Название счёта</label>
          <input
            id="account-name"
            type="text"
            maxLength="150"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Например, Зарплатная карта"
          />
        </div>
        <div className="field">
          <label htmlFor="account-balance">Начальный остаток, ₽</label>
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
            Сколько денег уже лежит на счёте. Валюта счёта: {currency}.
          </small>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary">
            {editing ? 'Сохранить' : 'Создать счёт'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
