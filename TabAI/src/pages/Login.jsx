"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { login } from "../api/auth"
import { LogIn } from "lucide-react"
import LoadingSpinner from "../components/LoadingSpinner"
import Alert from "../components/Alert"

const Login = () => {
  const [usernameOrEmail, setUsernameOrEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await login(usernameOrEmail, password)
      navigate("/")
    } catch (err) {
      setError(err.msg || "Login failed. Please check your credentials.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 p-8 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Login to TabAI</h1>
        <p className="text-gray-600 text-lg">Enter your credentials to access your account</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError("")} className="mb-6" />}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="usernameOrEmail" className="block text-base font-medium text-gray-700 mb-2">
            Username or Email
          </label>
          <input
            id="usernameOrEmail"
            type="text"
            value={usernameOrEmail}
            onChange={(e) => setUsernameOrEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
            placeholder="Enter your username or email"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-base font-medium text-gray-700 mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
            placeholder="Enter your password"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors duration-300 flex items-center justify-center text-base font-medium mt-8"
        >
          {loading ? (
            <LoadingSpinner size="small" />
          ) : (
            <>
              <LogIn className="h-5 w-5 mr-3" />
              Login
            </>
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-gray-600 text-base">
          Don't have an account?{" "}
          <Link to="/register" className="text-purple-600 hover:text-purple-800 font-medium">
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
