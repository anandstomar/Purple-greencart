// src/hooks/useAuth.jsx
import React, { useState, createContext, useContext } from 'react'
import API from '../api'
import jwtDecode from 'jwt-decode'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const auth = useProvideAuth()
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (ctx) return ctx
  return useProvideAuth()
}

function useProvideAuth() {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('gc_token')
    if (!token) return null
    try {
      return jwtDecode(token)
    } catch (e) {
      return null
    }
  })

  async function login({ email, password }) {
    const res = await API.post('/auth/login', { email, password })
    const { token } = res.data
    localStorage.setItem('gc_token', token)
    setUser(jwtDecode(token))
  }

  function logout() {
    localStorage.removeItem('gc_token')
    setUser(null)
  }

  return { user, login, logout }
}
