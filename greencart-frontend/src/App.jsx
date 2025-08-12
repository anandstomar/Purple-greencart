import React from 'react'
import { Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Drivers from './pages/Drivers'
import RoutesPage from './pages/Routes'
import Orders from './pages/Orders'
import { useAuth } from './hooks/useAuth'
import SimulationForm from "./pages/SimulationForm"


export default function App() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const noLayoutPages = ['/login']
  const isNoLayout = noLayoutPages.includes(location.pathname)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }


  return (
    <div className="min-h-screen bg-gray-50">
      {!isNoLayout && (
        <header className="bg-white shadow">
          <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <Link to="/" className="font-bold text-xl">GreenCart Dashboard</Link>
            <nav className="space-x-4">
              {user ? (
                <>
                  <Link to="/dashboard">Dashboard</Link>
                  <Link to="/simulation">Simulation</Link><Link to="/management/drivers">Drivers</Link>
                  <Link to="/management/routes">Routes</Link>
                  <Link to="/management/orders">Orders</Link>
                  <button onClick={handleLogout} className="ml-2 text-red-500">Logout</button>
                </>
              ) : (
                <Link to="/login">Login</Link>
              )}
            </nav>
          </div>
        </header>
      )}

      <main className={`${isNoLayout ? 'p-0' : 'max-w-6xl mx-auto p-4'}`}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />   <Route path="/management/drivers" element={<Protected><Drivers /></Protected>} />
          <Route path="/management/routes" element={<Protected><RoutesPage /></Protected>} />
          <Route path="/management/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/simulation" element={<Protected><SimulationForm /></Protected>} />
        </Routes>
      </main>
    </div>
  )
}

function Protected({ children }) {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return <div>Loading...</div>
  }
  if (!user) {
    return <Navigate to="/login" />
  }
  return children
}