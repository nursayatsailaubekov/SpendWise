import { CalendarDays } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useFinance } from '../context/useFinance.js'
import FigmaIcon from '../components/FigmaIcon.jsx'
import { PageHeading, ProgressBar, TransactionRows } from '../components/Shared.jsx'

function DashboardPage() {
  const navigate = useNavigate()
  const { transactions, categoryLimits, spent, earned, totalBalance, monthlyLimit, remainingBudget, formatMoney } =
    useFinance()
  const categorySpending = Object.keys(categoryLimits).map((category) => ({
    category,
    amount: transactions
      .filter((transaction) => transaction.type === 'expense' && transaction.category === category)
      .reduce((sum, transaction) => sum + transaction.amount, 0),
  }))
  const maximumCategorySpend = Math.max(...categorySpending.map((item) => item.amount), 1)
  const usage = monthlyLimit ? (spent / monthlyLimit) * 100 : 0

  return (
    <>
      <PageHeading
        action={
          <button className="button button-primary" onClick={() => navigate('/transactions?add=1')} type="button">
            <FigmaIcon name="plus" /> Add transaction
          </button>
        }
        description={`October 2026 · Total balance: ${formatMoney(totalBalance)}`}
        title="Dashboard"
      />

      <section aria-label="Monthly summary" className="stats-grid">
        <article className="stat-card stat-card-highlight">
          <span className="stat-label"><FigmaIcon name="wallet" /> Remaining monthly budget</span>
          <strong>{formatMoney(remainingBudget)}</strong>
          <small>Available within your October limit</small>
        </article>
        <article className="stat-card mobile-total-balance">
          <span className="stat-label"><FigmaIcon name="wallet" /> Total balance</span>
          <strong>{formatMoney(totalBalance)}</strong>
          <small>October 2026</small>
        </article>
        <article className="stat-card">
          <span className="stat-label"><FigmaIcon name="up" /> Income this month</span>
          <strong>{formatMoney(earned)}</strong>
          <small>October 2026</small>
        </article>
        <article className="stat-card">
          <span className="stat-label"><FigmaIcon name="down" /> Spending this month</span>
          <strong>{formatMoney(spent)}</strong>
          <small>October 2026</small>
        </article>
      </section>

      <section className="dashboard-insights">
        <article className="panel spending-chart-panel">
          <div className="panel-heading">
            <h2>Spending by category</h2>
            <span>October 2026</span>
          </div>
          <div className="bar-chart">
            {categorySpending.map(({ category, amount }) => (
              <div className="bar-chart-item" key={category}>
                <strong>{formatMoney(amount)}</strong>
                <span
                  className={`bar-chart-bar bar-${category.toLowerCase()}`}
                  style={{ height: `${Math.max(8, (amount / maximumCategorySpend) * 124)}px` }}
                />
                <small>{category}</small>
              </div>
            ))}
          </div>
          <p className="chart-total">Total spending {formatMoney(spent)}</p>
        </article>

        <article className="panel budget-overview">
          <div className="panel-heading">
            <h2><CalendarDays size={15} /> Monthly budget overview</h2>
          </div>
          <strong className="budget-remaining">{formatMoney(remainingBudget)} remaining</strong>
          <p>{formatMoney(spent)} of {formatMoney(monthlyLimit)} spent</p>
          <div className="budget-usage">
            <span>✓ {Math.round(usage)}% of limit used</span>
            <ProgressBar value={usage} label={`${Math.round(usage)} percent of monthly budget used`} />
          </div>
          <Link className="text-link" to="/budgets">View budgets ›</Link>
        </article>
      </section>

      <section className="panel recent-transactions">
        <div className="panel-heading">
          <h2>Recent transactions</h2>
          <Link className="text-link" to="/transactions">View all transactions ›</Link>
        </div>
        <TransactionRows
          formatMoney={formatMoney}
          onSelect={() => navigate('/transactions')}
          transactions={transactions.slice(0, 3)}
        />
      </section>
    </>
  )
}

export default DashboardPage
