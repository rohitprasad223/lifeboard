import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import DashboardLayout from './layouts/DashboardLayout'
import Login      from './pages/auth/Login'
import Register   from './pages/auth/Register'
import Dashboard  from './pages/dashboard/Dashboard'
import Expenses   from './pages/expenses/Expenses'
import Habits     from './pages/habits/Habits'
import Tasks      from './pages/tasks/Tasks'
import Goals      from './pages/goals/Goals'
import Mood       from './pages/mood/Mood'
import Learning   from './pages/learning/Learning'
import Profile    from './pages/Profile'
import NotFound   from './pages/NotFound'

const Guard = ({ children }) => {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Guard><DashboardLayout /></Guard>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="expenses"  element={<Expenses />} />
        <Route path="habits"    element={<Habits />} />
        <Route path="tasks"     element={<Tasks />} />
        <Route path="goals"     element={<Goals />} />
        <Route path="mood"      element={<Mood />} />
        <Route path="learning"  element={<Learning />} />
        <Route path="profile"   element={<Profile />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
