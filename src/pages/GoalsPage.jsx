import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { useFinance } from '../context/useFinance.js'
import FigmaIcon from '../components/FigmaIcon.jsx'
import { Modal, Notice, PageHeading, ProgressBar } from '../components/Shared.jsx'

function GoalForm({ goal, onCancel, onSave }) {
  const [name, setName] = useState(goal?.name || '')
  const [target, setTarget] = useState(goal ? String(goal.target) : '')
  const [current, setCurrent] = useState(goal ? String(goal.current) : '0')
  const [targetDate, setTargetDate] = useState(goal?.targetDate || '')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const amount = Number(target)
    const savings = Number(current || 0)
    if (!name.trim()) {
      setError('Enter a name for your goal.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a target amount greater than zero.')
      return
    }
    if (!Number.isFinite(savings) || savings < 0) {
      setError('Current savings must be zero or greater.')
      return
    }
    onSave({ name: name.trim(), target: amount, current: savings, targetDate })
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <label className="field">
        <span>Goal name</span>
        <input onChange={(event) => setName(event.target.value)} required value={name} />
      </label>
      <label className="field">
        <span>Target amount</span>
        <input min="1" onChange={(event) => setTarget(event.target.value)} required type="number" value={target} />
      </label>
      <div className="field-row">
        <label className="field">
          <span>Current savings (optional)</span>
          <input min="0" onChange={(event) => setCurrent(event.target.value)} type="number" value={current} />
        </label>
        <label className="field">
          <span>Target date (optional)</span>
          <input onChange={(event) => setTargetDate(event.target.value)} type="date" value={targetDate} />
        </label>
      </div>
      <Notice>{error}</Notice>
      <div className="form-actions">
        <button className="button button-outline" onClick={onCancel} type="button">Cancel</button>
        <button className="button button-primary" type="submit">Save</button>
      </div>
    </form>
  )
}

function GoalsPage() {
  const navigate = useNavigate()
  const { goalId } = useParams()
  const { goals, formatMoney, addGoal, updateGoal, deleteGoal } = useFinance()
  const [selectedId, setSelectedId] = useState(goalId || goals[0]?.id || '')
  const [deletePrompt, setDeletePrompt] = useState(false)
  const [notice, setNotice] = useState('')
  const editingGoal = goalId ? goals.find((goal) => goal.id === goalId) : null
  const selectedGoal = goals.find((goal) => goal.id === selectedId) || goals[0]
  const isNew = window.location.pathname.endsWith('/new')

  const saveGoal = (values) => {
    if (editingGoal) {
      updateGoal(editingGoal.id, values)
      setSelectedId(editingGoal.id)
      setNotice('Goal updated.')
    } else {
      addGoal(values)
      setNotice('Goal created.')
    }
    navigate('/goals')
  }

  if (isNew || goalId) {
    return (
      <>
        <button className="back-link" onClick={() => navigate('/goals')} type="button">
          <ArrowLeft size={15} /> Back to goals
        </button>
        <PageHeading
          description="Set a target for something you want to save for."
          title={editingGoal ? 'Edit goal' : 'Create goal'}
        />
        <section className="panel goal-editor-panel">
          <GoalForm
            goal={editingGoal}
            onCancel={() => navigate('/goals')}
            onSave={saveGoal}
          />
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeading
        action={
          <button className="button button-primary" onClick={() => navigate('/goals/new')} type="button">
            <FigmaIcon name="plus" /> Create goal
          </button>
        }
        description="Set a savings target you’d like to put money aside for."
        title="Goals"
      />
      <Notice tone="success">{notice}</Notice>
      {goals.length ? (
        <>
          <section aria-label="Savings goals" className="goal-card-grid">
            {goals.map((goal) => {
              const progress = goal.target ? (goal.current / goal.target) * 100 : 0
              return (
                <button
                  aria-pressed={selectedGoal?.id === goal.id}
                  className={`panel goal-card${selectedGoal?.id === goal.id ? ' selected' : ''}`}
                  key={goal.id}
                  onClick={() => setSelectedId(goal.id)}
                  type="button"
                >
                  <span className="goal-title"><FigmaIcon name="goals" /> {goal.name}</span>
                  <strong>{formatMoney(goal.current)} saved</strong>
                  <span className="goal-target">Target: {formatMoney(goal.target)}</span>
                  <span className="goal-progress-label"><FigmaIcon name="check" /> {Math.round(progress)}% saved</span>
                  <ProgressBar value={progress} label={`${goal.name} ${Math.round(progress)} percent saved`} />
                  <span className="text-link">View details ›</span>
                </button>
              )
            })}
          </section>
          {selectedGoal && (
            <section className="panel goal-details">
              <div className="panel-heading">
                <div>
                  <h2>Goal details</h2>
                  <span>{selectedGoal.name}</span>
                </div>
                <button
                  className="button button-outline"
                  onClick={() => navigate(`/goals/${selectedGoal.id}/edit`)}
                  type="button"
                >
                  Edit goal
                </button>
              </div>
              <div className="goal-detail-stats">
                <div><span>Current savings</span><strong>{formatMoney(selectedGoal.current)}</strong></div>
                <div><span>Target amount</span><strong>{formatMoney(selectedGoal.target)}</strong></div>
                <div><span>Remaining</span><strong>{formatMoney(Math.max(0, selectedGoal.target - selectedGoal.current))}</strong></div>
                <div><span>Target date</span><strong>{selectedGoal.targetDate || 'Not set'}</strong></div>
              </div>
              <ProgressBar
                value={selectedGoal.target ? (selectedGoal.current / selectedGoal.target) * 100 : 0}
                label={`${selectedGoal.name} savings progress`}
              />
              <small>
                {Math.round(selectedGoal.target ? (selectedGoal.current / selectedGoal.target) * 100 : 0)}% of target saved
              </small>
              <button className="button button-text goal-delete" onClick={() => setDeletePrompt(true)} type="button">
                Delete goal
              </button>
            </section>
          )}
        </>
      ) : (
        <section className="panel empty-state">
          <h2>No savings goals yet</h2>
          <p>Create a goal to start tracking your progress.</p>
          <button className="button button-primary" onClick={() => navigate('/goals/new')} type="button">Create goal</button>
        </section>
      )}
      {deletePrompt && selectedGoal && (
        <Modal className="confirmation-modal" onClose={() => setDeletePrompt(false)} title="Delete this goal?">
          <p>This savings goal will be removed.</p>
          <div className="form-actions">
            <button className="button button-outline" onClick={() => setDeletePrompt(false)} type="button">Cancel</button>
            <button
              className="button button-danger"
              onClick={() => {
                deleteGoal(selectedGoal.id)
                setDeletePrompt(false)
                setSelectedId('')
                setNotice('Goal deleted.')
              }}
              type="button"
            >
              Delete goal
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default GoalsPage
