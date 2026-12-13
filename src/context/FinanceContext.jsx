import { useCallback, useEffect, useMemo, useState } from 'react'
import { FinanceContext } from './FinanceContext.js'
import { seedData } from '../data/seedData.js'

const STORAGE_KEY = 'spendwise-data-v1'

function readSavedData() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return seedData

    const saved = JSON.parse(stored)
    return {
      ...seedData,
      ...saved,
      transactions: Array.isArray(saved.transactions) ? saved.transactions : seedData.transactions,
      goals: Array.isArray(saved.goals) ? saved.goals : seedData.goals,
      categoryLimits: saved.categoryLimits || seedData.categoryLimits,
      profile: saved.profile || seedData.profile,
    }
  } catch (error) {
    console.error('Could not read SpendWise data from local storage.', error)
    return seedData
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `spendwise-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function transactionBalance(transaction) {
  return transaction.type === 'income' ? transaction.amount : -transaction.amount
}

export function FinanceProvider({ children }) {
  const [data, setData] = useState(readSavedData)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (error) {
      console.error('Could not save SpendWise data to local storage.', error)
      window.dispatchEvent(
        new CustomEvent('spendwise-storage-error', {
          detail: 'Your changes could not be saved in this browser.',
        }),
      )
    }
  }, [data])

  const addTransaction = useCallback((transaction) => {
    const item = { ...transaction, id: createId() }
    setData((current) => ({
      ...current,
      transactions: [item, ...current.transactions],
      totalBalance: current.totalBalance + transactionBalance(item),
    }))
    return item
  }, [])

  const updateTransaction = useCallback((id, changes) => {
    setData((current) => {
      const previous = current.transactions.find((item) => item.id === id)
      if (!previous) return current
      const updated = { ...previous, ...changes }
      return {
        ...current,
        transactions: current.transactions.map((item) => (item.id === id ? updated : item)),
        totalBalance:
          current.totalBalance - transactionBalance(previous) + transactionBalance(updated),
      }
    })
  }, [])

  const deleteTransaction = useCallback((id) => {
    setData((current) => {
      const removed = current.transactions.find((item) => item.id === id)
      if (!removed) return current
      return {
        ...current,
        transactions: current.transactions.filter((item) => item.id !== id),
        totalBalance: current.totalBalance - transactionBalance(removed),
      }
    })
  }, [])

  const saveBudget = useCallback(({ monthlyLimit, categoryLimits }) => {
    setData((current) => ({ ...current, monthlyLimit, categoryLimits }))
  }, [])

  const addGoal = useCallback((goal) => {
    setData((current) => ({
      ...current,
      goals: [...current.goals, { ...goal, id: createId() }],
    }))
  }, [])

  const updateGoal = useCallback((id, changes) => {
    setData((current) => ({
      ...current,
      goals: current.goals.map((goal) => (goal.id === id ? { ...goal, ...changes } : goal)),
    }))
  }, [])

  const deleteGoal = useCallback((id) => {
    setData((current) => ({
      ...current,
      goals: current.goals.filter((goal) => goal.id !== id),
    }))
  }, [])

  const updateProfile = useCallback((profile) => {
    setData((current) => ({ ...current, profile }))
  }, [])

  const setCurrency = useCallback((currency) => {
    setData((current) => ({ ...current, currency }))
  }, [])

  const value = useMemo(() => {
    const expenses = data.transactions.filter((transaction) => transaction.type === 'expense')
    const income = data.transactions.filter((transaction) => transaction.type === 'income')
    const spent = expenses.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0)
    const earned = income.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0)

    const formatMoney = (amount) => {
      const rates = { KZT: 1, USD: 1 / 500, EUR: 1 / 540 }
      const converted = Math.round(Number(amount || 0) * (rates[data.currency] || 1))
      const number = new Intl.NumberFormat('ru-KZ', { maximumFractionDigits: 0 })
        .format(converted)
        .replace(/[\u00a0\u202f]/g, ' ')
      if (data.currency === 'USD') return `$${number}`
      if (data.currency === 'EUR') return `€${number}`
      return `${number} ₸`
    }

    return {
      ...data,
      spent,
      earned,
      remainingBudget: data.monthlyLimit - spent,
      formatMoney,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      saveBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      updateProfile,
      setCurrency,
    }
  }, [
    data,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    saveBudget,
    addGoal,
    updateGoal,
    deleteGoal,
    updateProfile,
    setCurrency,
  ])

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}
