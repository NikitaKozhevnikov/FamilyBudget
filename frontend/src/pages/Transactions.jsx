import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBudget } from '../context/BudgetContext'
import { addTransaction, deleteTransaction, updateTransaction } from '../api/db'
import { useLocale } from '../context/LocaleContext'
import { formatDate, formatMoney, formatSigned, todayISO } from '../utils/helpers'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import catSmall from '../assets/cat-small.png'

export default function Transactions() {
  const { data, reload, notify } = useBudget()
  const { t } = useLocale()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [modal, setModal] = useState(null)

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setModal({ mode: 'add' })
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const query = search.trim().toLowerCase()
  const list = data.transactions.filter((item) => {
    if (typeFilter !== 'all' && item.type_id !== Number(typeFilter)) {
      return false
    }
    if (categoryFilter !== 'all' && item.category_id !== Number(categoryFilter)) {
      return false
    }
    if (accountFilter !== 'all' && item.account_id !== Number(accountFilter)) {
      return false
    }
    if (query) {
      const text = `${item.category_name} ${item.account_name} ${item.transaction_comment} ${item.author_name}`.toLowerCase()
      if (!text.includes(query)) {
        return false
      }
    }
    return true
  })

  let listIncome = 0
  let listExpense = 0
  list.forEach((item) => {
    if (item.type_id === 1) {
      listIncome += Number(item.amount)
    } else {
      listExpense += Number(item.amount)
    }
  })

  const hasFilters =
    search.trim() !== '' || typeFilter !== 'all' || accountFilter !== 'all' || categoryFilter !== 'all'

  function resetFilters() {
    setSearch('')
    setTypeFilter('all')
    setAccountFilter('all')
    setCategoryFilter('all')
  }

  async function handleDelete(item) {
    const ok = window.confirm(
      t('tx.delete_confirm', { name: item.category_name, amount: formatMoney(item.amount) })
    )
    if (!ok) {
      return
    }
    try {
      await deleteTransaction(item.transaction_id)
      await reload()
      notify(t('tx.deleted'))
    } catch (err) {
      notify(err.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('tx.title')}</h1>
          <p>{t('tx.subtitle')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModal({ mode: 'add' })}>
          <Icon name="plus" size={18} />
          {t('tx.add')}
        </button>
      </div>

      <div className="card filters-card">
        <div className="filters-grid">
          <div className="field">
            <label htmlFor="tx-search">{t('tx.search')}</label>
            <input
              id="tx-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('tx.search_ph')}
            />
          </div>
          <div className="field">
            <label htmlFor="tx-type-filter">{t('tx.type')}</label>
            <select
              id="tx-type-filter"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="all">{t('tx.all_types')}</option>
              <option value="1">{t('common.incomes')}</option>
              <option value="2">{t('common.expenses')}</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="tx-account-filter">{t('tx.account')}</label>
            <select
              id="tx-account-filter"
              value={accountFilter}
              onChange={(event) => setAccountFilter(event.target.value)}
            >
              <option value="all">{t('tx.all_accounts')}</option>
              {data.accounts.map((account) => (
                <option key={account.account_id} value={account.account_id}>
                  {account.account_name}
                  {account.is_archived ? t('common.archived_parens') : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="tx-category-filter">{t('tx.category')}</label>
            <select
              id="tx-category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">{t('tx.all_categories')}</option>
              {data.categories.map((category) => (
                <option key={category.category_id} value={category.category_id}>
                  {category.category_name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn btn-outline filters-reset"
            onClick={resetFilters}
            disabled={!hasFilters}
          >
            {t('common.reset')}
          </button>
        </div>
      </div>

      <div className="list-summary">
        <span>
          {t('tx.found_label')}: <b>{list.length}</b>
        </span>
        <span>
          {t('common.income')}: <b>{formatMoney(listIncome)}</b>
        </span>
        <span>
          {t('common.expense')}: <b>{formatMoney(listExpense)}</b>
        </span>
      </div>

      <section className="card table-card">
        <p className="table-hint">{t('tx.hint')}</p>
        {list.length === 0 ? (
          <div className="empty">
            <img src={catSmall} alt="" />
            <h3>{data.transactions.length === 0 ? t('tx.empty_title') : t('tx.no_results')}</h3>
            <p>
              {data.transactions.length === 0 ? t('tx.empty_text') : t('tx.no_results_text')}
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table transactions-table">
              <thead>
                <tr>
                  <th>{t('tx.col_date')}</th>
                  <th>{t('tx.col_category')}</th>
                  <th>{t('tx.col_account')}</th>
                  <th>{t('tx.col_comment')}</th>
                  <th>{t('tx.col_author')}</th>
                  <th className="right">{t('tx.col_amount')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((item) => (
                  <tr key={item.transaction_id}>
                    <td className="nowrap">{formatDate(item.transaction_date)}</td>
                    <td>
                      <span className="cat-cell">
                        <i className="dot" style={{ background: item.category_color }} />
                        {item.category_name}
                        <span className={`type-badge ${item.type_id === 1 ? 'income' : 'expense'}`}>
                          {item.type_id === 1 ? t('common.income') : t('common.expense')}
                        </span>
                      </span>
                    </td>
                    <td className="nowrap">{item.account_name}</td>
                    <td className="comment-cell">{item.transaction_comment || '—'}</td>
                    <td className="nowrap">{item.author_name}</td>
                    <td className={`right nowrap amount ${item.type_id === 1 ? 'income' : 'expense'}`}>
                      {formatSigned(item.type_id === 1 ? item.amount : -item.amount)}
                    </td>
                    <td className="actions-cell">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setModal({ mode: 'edit', item })}
                          title={t('tx.edit_aria')}
                          aria-label={t('tx.edit_aria')}
                        >
                          <Icon name="edit" size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => handleDelete(item)}
                          title={t('tx.delete_aria')}
                          aria-label={t('tx.delete_aria')}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal && <TransactionModal modal={modal} data={data} onClose={() => setModal(null)} />}
    </>
  )
}
function TransactionModal({ modal, data, onClose }) {
  const { session } = useAuth()
  const { reload, notify } = useBudget()
  const { t } = useLocale()
  const editing = modal.mode === 'edit' ? modal.item : null

  const [typeId, setTypeId] = useState(editing ? editing.type_id : 2)
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [date, setDate] = useState(editing ? editing.transaction_date : todayISO())
  const [categoryId, setCategoryId] = useState(editing ? String(editing.category_id) : '')
  const [accountId, setAccountId] = useState(() => {
    if (editing) {
      return String(editing.account_id)
    }
    const first = data.accounts.find((item) => !item.is_archived)
    return first ? String(first.account_id) : ''
  })
  const [comment, setComment] = useState(editing ? editing.transaction_comment : '')
  const [error, setError] = useState('')

  const categories = data.categories.filter((item) => item.type_id == null || item.type_id === typeId)
  const accounts = data.accounts.filter(
    (item) => !item.is_archived || (editing && item.account_id === editing.account_id)
  )
  const selectedAccount = data.accounts.find((item) => item.account_id === Number(accountId))

  function changeType(nextType) {
    setTypeId(nextType)
    const stillFits = data.categories.some(
      (item) => item.category_id === Number(categoryId) && item.type_id === nextType
    )
    if (!stillFits) {
      setCategoryId('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      const payload = {
        type_id: typeId,
        amount: Number(String(amount).replace(',', '.')),
        category_id: Number(categoryId),
        account_id: Number(accountId),
        transaction_date: date,
        transaction_comment: comment
      }
      if (editing) {
        await updateTransaction(editing.transaction_id, payload)
      } else {
        await addTransaction(data.group.group_id, session.user.user_id, payload)
      }
      await reload()
      notify(editing ? t('tx.updated') : t('tx.added'))
      onClose()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal title={editing ? t('tx.modal_edit') : t('tx.modal_new')} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <span className="field-label">{t('tx.op_type')}</span>
          <div className="type-toggle">
            <button
              type="button"
              className={typeId === 2 ? 'active expense' : ''}
              onClick={() => changeType(2)}
            >
              {t('common.expense')}
            </button>
            <button
              type="button"
              className={typeId === 1 ? 'active income' : ''}
              onClick={() => changeType(1)}
            >
              {t('common.income')}
            </button>
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="tx-amount">{t('tx.amount_label')}</label>
            <input
              id="tx-amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
            />
          </div>
          <div className="field">
            <label htmlFor="tx-date">{t('tx.date_label')}</label>
            <input
              id="tx-date"
              type="date"
              max={todayISO()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="tx-category">{t('tx.category_label')}</label>
          <select
            id="tx-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">{t('tx.choose_category')}</option>
            {categories.map((category) => (
              <option key={category.category_id} value={category.category_id}>
                {category.category_name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="tx-account">{t('tx.account_label')}</label>
          <select
            id="tx-account"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
          >
            <option value="">{t('tx.choose_account')}</option>
            {accounts.map((account) => (
              <option key={account.account_id} value={account.account_id}>
                {account.account_name}
                {account.is_archived
                  ? t('common.archived_parens')
                  : ` — ${formatMoney(account.balance)}`}
              </option>
            ))}
          </select>
          {selectedAccount && (
            <small className="field-hint">
              {selectedAccount.is_archived
                ? t('tx.archived_hint')
                : t('tx.balance_hint', { amount: formatMoney(selectedAccount.balance) })}
            </small>
          )}
        </div>

        <div className="field">
          <label htmlFor="tx-comment">{t('tx.comment_label')}</label>
          <input
            id="tx-comment"
            type="text"
            maxLength="100"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder={t('common.optional')}
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="btn btn-primary">
            {editing ? t('common.save') : t('common.add')}
          </button>
        </div>
      </form>
    </Modal>
  )
}