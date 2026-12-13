import { useEffect } from 'react'
import { X } from 'lucide-react'
import FigmaIcon from './FigmaIcon.jsx'
import { formatDate } from '../utils/formatDate.js'

export function PageHeading({ title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  )
}

export function Modal({ title, children, onClose, className = '' }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby="modal-title"
        aria-modal="true"
        className={`modal ${className}`}
        role="dialog"
      >
        <div className="modal-heading">
          <h2 id="modal-title">{title}</h2>
          <button aria-label="Close dialog" className="icon-button" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

export function ProgressBar({ value, label, tone = 'teal' }) {
  const progress = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div
      aria-label={label || `${Math.round(progress)}% complete`}
      aria-valuemax="100"
      aria-valuemin="0"
      aria-valuenow={Math.round(progress)}
      className={`progress-track progress-${tone}`}
      role="progressbar"
    >
      <span style={{ width: `${progress}%` }} />
    </div>
  )
}

export function Notice({ children, tone = 'error' }) {
  if (!children) return null
  return (
    <p className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}

export function TransactionRows({ transactions, formatMoney, onSelect }) {
  if (!transactions.length) {
    return <p className="empty-state">No transactions match your search.</p>
  }

  return (
    <div className="transaction-list">
      <div aria-hidden="true" className="transaction-list-head">
        <span>Description</span>
        <span>Category</span>
        <span>Date</span>
        <span className="align-right">Amount</span>
        <span />
      </div>
      {transactions.map((transaction) => {
        const isIncome = transaction.type === 'income'
        return (
          <button
            aria-label={`View ${transaction.title}, ${formatMoney(transaction.amount)}`}
            className="transaction-row"
            key={transaction.id}
            onClick={() => onSelect?.(transaction)}
            type="button"
          >
            <span className="transaction-description">
              <strong>{transaction.title}</strong>
              <small className="mobile-transaction-meta">
                <span className={`category-badge category-${transaction.category.toLowerCase()}`}>
                  {transaction.category}
                </span>
                <span>{formatDate(transaction.date)}</span>
              </small>
            </span>
            <span className="transaction-category">
              <span className={`category-badge category-${transaction.category.toLowerCase()}`}>
                {transaction.category}
              </span>
            </span>
            <span className="transaction-date">{formatDate(transaction.date)}</span>
            <span className={`transaction-amount ${isIncome ? 'amount-income' : ''}`}>
              {isIncome ? '+' : '−'}
              {formatMoney(transaction.amount)}
            </span>
            <span className="transaction-chevron"><FigmaIcon name="right" /></span>
          </button>
        )
      })}
    </div>
  )
}
