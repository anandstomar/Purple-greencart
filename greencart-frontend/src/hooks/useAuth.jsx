import React, { useState, createContext, useContext, useEffect } from 'react'
import API from '../api'
import jwtDecode from 'jwt-decode'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const auth = useProvideAuth()
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

function useProvideAuth() {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('gc_token')
    if (token) {
      try {
        const decodedToken = jwtDecode(token)
        setUser(decodedToken)
      } catch (e) {
        localStorage.removeItem('gc_token')
      }
    }
    setIsLoading(false)
  }, []) 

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

  return { user, isLoading, login, logout }
}