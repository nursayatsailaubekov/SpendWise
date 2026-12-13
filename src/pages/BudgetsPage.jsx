import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useFinance } from '../context/useFinance.js'
import FigmaIcon from '../components/FigmaIcon.jsx'
import { Notice, PageHeading, ProgressBar } from '../components/Shared.jsx'

const budgetCategories = ['Housing', 'Food', 'Transport', 'Study']

function BudgetEditor({ onCancel, onSave }) {
  const finance = useFinance()
  const [monthlyLimit, setMonthlyLimit] = useState(String(finance.monthlyLimit))
  const [categoryLimits, setCategoryLimits] = useState(() =>
    Object.fromEntries(budgetCategories.map((category) => [category, String(finance.categoryLimits[category] || '')])),
  )
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const monthly = Number(monthlyLimit)
    if (!Number.isFinite(monthly) || monthly <= 0) {
      setError('Enter a monthly limit greater than zero.')
      return
    }
    const limits = {}
    for (const [category, value] of Object.entries(categoryLimits)) {
      if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        setError(`${category} must be zero or greater.`)
        return
      }
      if (value !== '') limits[category] = Number(value)
    }
    onSave({ monthlyLimit: monthly, categoryLimits: limits })
  }

  return (
    <form className="form-stack budget-form" onSubmit={submit}>
      <label className="field">
        <span>Monthly limit</span>
        <input
          min="1"
          onChange={(event) => setMonthlyLimit(event.target.value)}
          required
          type="number"
          value={monthlyLimit}
        />
      </label>
      <div className="form-divider" />
      <h3>Category limits <span>(optional)</span></h3>
      <div className="budget-category-fields">
        {budgetCategories.map((category) => (
          <label className="field" key={category}>
            <span>{category}</span>
            <input
              min="0"
              onChange={(event) =>
                setCategoryLimits((current) => ({ ...current, [category]: event.target.value }))
              }
              type="number"
              value={categoryLimits[category]}
            />
          </label>
        ))}
      </div>
      <Notice>{error}</Notice>
      <div className="form-actions">
        <button className="button button-outline" onClick={onCancel} type="button">Cancel</button>
        <button className="button button-primary" type="submit">Save</button>
      </div>
    </form>
  )
}

function BudgetsPage() {
  const { mode } = useParams()
  const navigate = useNavigate()
  const { monthlyLimit, categoryLimits, transactions, spent, remainingBudget, formatMoney, saveBudget } = useFinance()
  const [notice, setNotice] = useState('')
  const isEditing = mode === 'new' || mode === 'edit'
  const usage = monthlyLimit ? (spent / monthlyLimit) * 100 : 0

  const handleSave = (values) => {
    saveBudget(values)
    setNotice('Budget saved.')
    navigate('/budgets')
  }

  if (isEditing) {
    return (
      <>
        <button className="back-link" onClick={() => navigate('/budgets')} type="button">
          <ArrowLeft size={15} /> Back to budgets
        </button>
        <PageHeading
          description="Set a monthly limit that works for you. Category limits are optional."
          title={mode === 'new' ? 'Create budget' : 'Edit budget'}
        />
        <section className="panel budget-editor-panel">
          <h2>October 2026</h2>
          <BudgetEditor onCancel={() => navigate('/budgets')} onSave={handleSave} />
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeading
        action={
          <button className="button button-primary" onClick={() => navigate('/budgets/new')} type="button">
            <FigmaIcon name="plus" /> Create budget
          </button>
        }
        description="See what’s left and adjust your monthly or category limits when plans change."
        title="Budgets"
      />
      <Notice tone="success">{notice}</Notice>
      <section className="panel monthly-budget-panel">
        <div className="panel-heading">
          <div>
            <h2>Monthly budget</h2>
            <span>October 2026</span>
          </div>
          <button className="button button-outline" onClick={() => navigate('/budgets/edit')} type="button">
            Edit budget
          </button>
        </div>
        <div className="monthly-budget-stats">
          <div><span>Monthly limit</span><strong>{formatMoney(monthlyLimit)}</strong></div>
          <div><span>Spent</span><strong>{formatMoney(spent)}</strong></div>
          <div className="remaining-stat"><span>Remaining</span><strong>{formatMoney(remainingBudget)}</strong></div>
        </div>
        <ProgressBar value={usage} label={`${Math.round(usage)} percent of monthly limit used`} />
        <small>{Math.round(usage)}% of your monthly limit used</small>
      </section>

      <section className="category-budgets">
        <h2>Category budgets</h2>
        <div className="category-budget-grid">
          {Object.entries(categoryLimits).map(([category, limit]) => {
            const categorySpent = transactions
              .filter((transaction) => transaction.type === 'expense' && transaction.category === category)
              .reduce((sum, transaction) => sum + transaction.amount, 0)
            const percentage = limit ? (categorySpent / limit) * 100 : 0
            const left = limit - categorySpent
            return (
              <article className="panel category-budget-card" key={category}>
                <span className={`category-badge category-${category.toLowerCase()}`}>{category}</span>
                <div className="category-budget-stats">
                  <div><span>Spent</span><strong>{formatMoney(categorySpent)}</strong></div>
                  <div><span>Limit</span><strong>{formatMoney(limit)}</strong></div>
                </div>
                <strong className="category-left">{formatMoney(left)} left</strong>
                <ProgressBar
                  tone={percentage >= 90 ? 'amber' : 'teal'}
                  value={percentage}
                  label={`${category} budget ${Math.round(percentage)} percent used`}
                />
                <small className={percentage >= 90 ? 'near-limit' : ''}>
                  {percentage >= 90 ? `${Math.round(percentage)}% · Near limit` : `${Math.round(percentage)}%`}
                </small>
              </article>
            )
          })}
        </div>
      </section>

      {Object.keys(categoryLimits).length === 0 && (
        <p className="empty-state">No category limits yet. <Link to="/budgets/edit">Add limits</Link></p>
      )}
      <span className="visually-hidden">{transactions.length} transactions considered for this budget.</span>
    </>
  )
}

export default BudgetsPage
