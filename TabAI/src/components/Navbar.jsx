"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { isAuthenticated, getCurrentUser, logout } from "../api/auth"
import { X, Music, LogOut, LogIn, UserPlus, List } from "lucide-react"

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const authenticated = isAuthenticated()
  const user = getCurrentUser()

  const handleLogout = () => {
    logout()
    navigate("/login")
    setIsOpen(false)
  }

  return (
    <nav className="bg-gradient-to-r from-purple-700 to-indigo-900 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <Music className="h-10 w-10 text-white" />
              <span className="ml-3 text-2xl font-bold text-white">TabAI</span>
            </Link>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-6">
              <Link
                to="/"
                className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium"
              >
                Home
              </Link>

              {authenticated ? (
                <>
                  <Link
                    to="/mytabs"
                    className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium"
                  >
                    My Tabs
                  </Link>
                  <Link
                    to="/create"
                    className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium"
                  >
                    Create Tab
                  </Link>
                  <Link
                    to="/profile"
                    className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium"
                  >
                    Profile
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin/lookup"
                      className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium flex items-center"
                  >
                    <LogOut className="h-5 w-5 mr-2" /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium flex items-center"
                  >
                    <LogIn className="h-5 w-5 mr-2" /> Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-white hover:bg-purple-600 hover:text-white px-4 py-2 rounded-md text-base font-medium flex items-center"
                  >
                    <UserPlus className="h-5 w-5 mr-2" /> Register
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-3 rounded-md text-white hover:text-white hover:bg-purple-600 focus:outline-none"
            >
              {isOpen ? <X className="h-7 w-7" /> : <List className="h-7 w-7" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-purple-800">
          <div className="px-4 pt-3 pb-4 space-y-2">
            <Link
              to="/"
              className="text-white hover:bg-purple-600 block px-4 py-3 rounded-md text-base font-medium"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>

            {authenticated ? (
              <>
                <Link
                  to="/mytabs"
                  className="text-white hover:bg-purple-600 block px-4 py-3 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  My Tabs
                </Link>
                <Link
                  to="/create"
                  className="text-white hover:bg-purple-600 block px-4 py-3 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Create Tab
                </Link>
                <Link
                  to="/profile"
                  className="text-white hover:bg-purple-600 block px-4 py-3 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Profile
                </Link>
                {user?.role === "admin" && (
                  <Link
                    to="/admin/lookup"
                    className="text-white hover:bg-purple-600 block px-4 py-3 rounded-md text-base font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="text-white hover:bg-purple-600 block w-full text-left px-4 py-3 rounded-md text-base font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-white hover:bg-purple-600 block px-4 py-3 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-white hover:bg-purple-600 block px-4 py-3 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
