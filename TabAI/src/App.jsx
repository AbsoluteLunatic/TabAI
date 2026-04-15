"use client"

import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { useState, useEffect } from "react"
import Navbar from "./components/Navbar"
import ProtectedRoute from "./components/ProtectedRoute"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import UserProfile from "./pages/UserProfile"
import MyTabs from "./pages/MyTabs"
import TabCreate from "./pages/TabCreate"
import TabViewer from "./pages/TabViewer"
import AdminUserLookup from "./pages/AdminUserLookup"
import AdminUserDetails from "./pages/AdminUserDetails"
import LoadingSpinner from "./components/LoadingSpinner"
import Alert from "./components/Alert"

function App() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    // Simulate checking authentication status
    const checkAuth = async () => {
      try {
        // In a real app, you might verify the token with the server here
        setLoading(false)
      } catch (err) {
        setError("Failed to initialize application. Please refresh the page.")
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <main className="py-10">
          {error && (
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
              <Alert type="error" message={error} />
            </div>
          )}

          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/tab/:id" element={<TabViewer />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/mytabs" element={<MyTabs />} />
              <Route path="/create" element={<TabCreate />} />
            </Route>

            {/* Admin routes */}
            <Route element={<ProtectedRoute requireAdmin={true} />}>
              <Route path="/admin/lookup" element={<AdminUserLookup />} />
              <Route path="/admin/user/:id" element={<AdminUserDetails />} />
            </Route>
          </Routes>
        </main>

        <footer className="bg-white border-t border-gray-200 py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-gray-500 text-base">
              &copy; {new Date().getFullYear()} TabAI. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App
