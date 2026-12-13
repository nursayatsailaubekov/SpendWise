import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import { FinanceProvider } from './context/FinanceContext.jsx'
import AuthPage from './pages/AuthPage.jsx'
import BudgetsPage from './pages/BudgetsPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import GoalsPage from './pages/GoalsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import TransactionsPage from './pages/TransactionsPage.jsx'

function App() {
  return (
    <FinanceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/budgets" element={<BudgetsPage />} />
            <Route path="/budgets/:mode" element={<BudgetsPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/goals/new" element={<GoalsPage />} />
            <Route path="/goals/:goalId/edit" element={<GoalsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="/signin" element={<AuthPage mode="signin" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </FinanceProvider>
  )
}

export default App
