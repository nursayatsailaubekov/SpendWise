import { useEffect, useMemo, useState } from 'react'
import { Trash2, Pencil } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useFinance } from '../context/useFinance.js'
import FigmaIcon from '../components/FigmaIcon.jsx'
import { Modal, Notice, PageHeading, TransactionRows } from '../components/Shared.jsx'
import { formatDate } from '../utils/formatDate.js'

const expenseCategories = ['Housing', 'Food', 'Transport', 'Study', 'Other']

function TransactionForm({ transaction, onCancel, onSave }) {
  const [type, setType] = useState(transaction?.type || 'expense')
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : '')
  const [category, setCategory] = useState(transaction?.category || '')
  const [date, setDate] = useState(transaction?.date || '2026-10-24')
  const [note, setNote] = useState(transaction?.note || '')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const parsedAmount = Number(amount)
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than zero.')
      return
    }
    if (!date) {
      setError('Choose a transaction date.')
      return
    }
    const finalCategory = category
    if (!finalCategory) {
      setError('Choose a category.')
      return
    }
    onSave({
      type,
      amount: parsedAmount,
      category: finalCategory,
      date,
      note: note.trim(),
      title:
        transaction && note.trim() === transaction.note
          ? transaction.title
          : note.trim() || `${finalCategory} ${type}`,
    })
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <fieldset className="type-toggle">
        <legend>Type</legend>
        <div>
          {['expense', 'income'].map((option) => (
            <button
              aria-pressed={type === option}
              className={`type-option${type === option ? ' selected' : ''}`}
              key={option}
              onClick={() => {
                setType(option)
                setCategory(option === 'income' ? 'Income' : '')
              }}
              type="button"
            >
              {option === 'expense' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="field">
        <span>Amount</span>
        <input
          autoFocus
          min="1"
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Enter amount"
          required
          step="1"
          type="number"
          value={amount}
        />
      </label>

      <div className="field-row">
        {type === 'expense' && (
          <label className="field">
            <span>Category</span>
            <select onChange={(event) => setCategory(event.target.value)} required value={category}>
              <option value="">Select category</option>
              {expenseCategories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        )}
        {type === 'income' && (
          <label className="field">
            <span>Category</span>
            <select onChange={(event) => setCategory(event.target.value)} required value={category}>
              <option value="Income">Income</option>
              <option value="Other income">Other income</option>
            </select>
          </label>
        )}
        <label className="field">
          <span>Date</span>
          <input onChange={(event) => setDate(event.target.value)} required type="date" value={date} />
        </label>
      </div>

      <label className="field">
        <span>Note (optional)</span>
        <input
          onChange={(event) => setNote(event.target.value)}
          placeholder="Add a note"
          value={note}
        />
      </label>
      <Notice>{error}</Notice>
      <div className="form-actions">
        <button className="button button-outline" onClick={onCancel} type="button">Cancel</button>
        <button className="button button-primary" type="submit">Save</button>
      </div>
    </form>
  )
}

function TransactionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { transactions, formatMoney, addTransaction, updateTransaction, deleteTransaction } = useFinance()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [month, setMonth] = useState('2026-10')
  const [dialog, setDialog] = useState(searchParams.get('add') === '1' ? 'add' : '')
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const categories = useMemo(
    () => [...new Set(transactions.map((transaction) => transaction.category))],
    [transactions],
  )
  const filteredTransactions = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return transactions.filter((transaction) => {
      const matchesSearch =
        !normalizedSearch ||
        `${transaction.title} ${transaction.note} ${transaction.category}`.toLowerCase().includes(normalizedSearch)
      const matchesCategory = !category || transaction.category === category
      const matchesMonth = !month || transaction.date.startsWith(month)
      return matchesSearch && matchesCategory && matchesMonth
    })
  }, [transactions, search, category, month])

  const saveTransaction = (values) => {
    if (selected) {
      updateTransaction(selected.id, values)
      setNotice('Transaction updated.')
    } else {
      addTransaction(values)
      setNotice('Transaction added.')
    }
    setDialog('')
    setSelected(null)
  }

  const startEdit = () => setDialog('edit')

  const confirmDelete = () => {
    if (!selected) return
    deleteTransaction(selected.id)
    setDialog('')
    setSelected(null)
    setNotice('Transaction deleted.')
  }

  return (
    <>
      <PageHeading
        action={
          <button
            className="button button-primary"
            onClick={() => {
              setSelected(null)
              setDialog('add')
            }}
            type="button"
          >
            <FigmaIcon name="plus" /> Add transaction
          </button>
        }
        description="Review what came in and what you spent."
        title="Transactions"
      />
      <Notice tone="success">{notice}</Notice>

      <section aria-label="Search and filters" className="filter-bar">
        <label className="field search-field">
          <span>Search</span>
          <div className="input-with-icon">
            <FigmaIcon name="search" />
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search transactions"
              type="search"
              value={search}
            />
          </div>
        </label>
        <label className="field">
          <span>Category</span>
          <select onChange={(event) => setCategory(event.target.value)} value={category}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Date</span>
          <input onChange={(event) => setMonth(event.target.value)} type="month" value={month} />
        </label>
        <button
          className="button button-text clear-filters"
          onClick={() => {
            setSearch('')
            setCategory('')
            setMonth('')
          }}
          type="button"
        >
          Clear filters
        </button>
      </section>

      <section className="panel transaction-history">
        <div className="panel-heading">
          <h2>Transaction history</h2>
          <span>{filteredTransactions.length} transactions</span>
        </div>
        <TransactionRows
          formatMoney={formatMoney}
          onSelect={(transaction) => {
            setSelected(transaction)
            setDialog('details')
          }}
          transactions={filteredTransactions}
        />
      </section>

      {(dialog === 'add' || dialog === 'edit') && (
        <Modal
          className="transaction-modal"
          onClose={() => {
            setDialog('')
            setSelected(null)
          }}
          title={dialog === 'edit' ? 'Edit transaction' : 'Add transaction'}
        >
          <TransactionForm
            key={selected?.id || 'new'}
            onCancel={() => {
              setDialog('')
              setSelected(null)
            }}
            onSave={saveTransaction}
            transaction={dialog === 'edit' ? selected : null}
          />
        </Modal>
      )}

      {dialog === 'details' && selected && (
        <Modal onClose={() => setDialog('')} title="Transaction details">
          <div className="transaction-detail">
            <strong>{selected.title}</strong>
            <b className={selected.type === 'income' ? 'amount-income' : ''}>
              {selected.type === 'income' ? '+' : '−'}{formatMoney(selected.amount)}
            </b>
            <dl>
              <div><dt>Type</dt><dd>{selected.type === 'income' ? 'Income' : 'Expense'}</dd></div>
              <div><dt>Category</dt><dd>{selected.category}</dd></div>
              <div><dt>Date</dt><dd>{formatDate(selected.date)}</dd></div>
              <div><dt>Note</dt><dd>{selected.note || '—'}</dd></div>
            </dl>
            <div className="form-actions">
              <button className="button button-outline" onClick={startEdit} type="button">
                <Pencil size={15} /> Edit
              </button>
              <button className="button button-danger" onClick={() => setDialog('delete')} type="button">
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </div>
        </Modal>
      )}

      {dialog === 'delete' && selected && (
        <Modal className="confirmation-modal" onClose={() => setDialog('details')} title="Delete this transaction?">
          <p>This transaction will be removed. This can’t be undone.</p>
          <div className="form-actions">
            <button className="button button-outline" onClick={() => setDialog('details')} type="button">Cancel</button>
            <button className="button button-danger" onClick={confirmDelete} type="button">Delete transaction</button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default TransactionsPage
