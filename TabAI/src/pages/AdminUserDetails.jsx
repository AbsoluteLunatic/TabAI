"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { getUserById, deleteUser } from "../api/admin"
import { ArrowLeft, Trash2, User } from "lucide-react"
import LoadingSpinner from "../components/LoadingSpinner"
import Alert from "../components/Alert"

const AdminUserDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true)
      setError("")

      try {
        const userData = await getUserById(id)
        setUser(userData)
      } catch (err) {
        setError("Failed to load user details. The user may not exist.")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [id])

  const handleDeleteUser = async () => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      return
    }

    setDeleting(true)

    try {
      await deleteUser(id)
      navigate("/admin/lookup", { state: { message: "User deleted successfully" } })
    } catch (err) {
      setError(err.msg || "Failed to delete user. Please try again.")
      console.error(err)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Alert type="error" message={error} />
        <div className="mt-4">
          <Link to="/admin/lookup" className="text-purple-600 hover:text-purple-800 flex items-center">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to User List
          </Link>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <User className="h-12 w-12 mx-auto text-gray-400 mb-3" />
          <h3 className="text-lg font-medium text-gray-900">User not found</h3>
          <p className="mt-1 text-gray-500">The user you're looking for doesn't exist or has been removed.</p>
          <Link to="/admin/lookup" className="mt-4 inline-block text-purple-600 hover:text-purple-800">
            Back to User List
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="mb-4">
        <Link to="/admin/lookup" className="text-purple-600 hover:text-purple-800 flex items-center">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to User List
        </Link>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">User Details</h1>

          <button
            onClick={handleDeleteUser}
            disabled={deleting || user.role === "admin"}
            className={`text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 flex items-center ${
              user.role === "admin"
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-red-600 hover:bg-red-700 focus:ring-red-500"
            }`}
            title={user.role === "admin" ? "Cannot delete admin users" : "Delete user"}
          >
            {deleting ? (
              <LoadingSpinner size="small" />
            ) : (
              <>
                <Trash2 className="h-5 w-5 mr-2" />
                Delete User
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <h2 className="text-sm font-medium text-gray-500">Username</h2>
            <p className="mt-1 text-lg text-gray-900">{user.username}</p>
          </div>

          <div>
            <h2 className="text-sm font-medium text-gray-500">Email</h2>
            <p className="mt-1 text-lg text-gray-900">{user.email}</p>
          </div>

          <div>
            <h2 className="text-sm font-medium text-gray-500">Role</h2>
            <p className="mt-1">
              <span
                className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  user.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"
                }`}
              >
                {user.role}
              </span>
            </p>
          </div>

          <div>
            <h2 className="text-sm font-medium text-gray-500">Status</h2>
            <p className="mt-1">
              <span
                className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                {user.isActive ? "Active" : "Inactive"}
              </span>
            </p>
          </div>

          <div>
            <h2 className="text-sm font-medium text-gray-500">Created At</h2>
            <p className="mt-1 text-lg text-gray-900">{new Date(user.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4">
          <h2 className="text-lg font-medium text-gray-800 mb-2">User Activity</h2>
          <p className="text-gray-600">This section could display user activity logs, tab creation history, etc.</p>
        </div>
      </div>
    </div>
  )
}

export default AdminUserDetails
