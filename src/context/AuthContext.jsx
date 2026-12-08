import { useState } from "react"
import { AuthContext } from "./useAuth"

function readInitialUser() {
  const savedUser = localStorage.getItem('user')
  if (!savedUser) return null
  try {
    return JSON.parse(savedUser)
  } catch {
    localStorage.removeItem('user')
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(readInitialUser)
  const loading = false
  
  function login(newToken, newUser) {
    setToken(newToken)
    setUser(newUser)
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
  }

  function logout() {
    setToken(null)
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
  
  const value = { user, token, loading, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}