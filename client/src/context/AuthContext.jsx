import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(() => { try { return JSON.parse(localStorage.getItem('ld_user')) } catch { return null } })
  const [token, setToken] = useState(() => localStorage.getItem('ld_token'))

  useEffect(() => {
    if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    else delete api.defaults.headers.common['Authorization']
  }, [token])

  const login = (userData, authToken) => {
    setUser(userData); setToken(authToken)
    localStorage.setItem('ld_user', JSON.stringify(userData))
    localStorage.setItem('ld_token', authToken)
    api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`
  }
  const logout = () => {
    setUser(null); setToken(null)
    localStorage.removeItem('ld_user')
    localStorage.removeItem('ld_token')
    delete api.defaults.headers.common['Authorization']
  }

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>
}
