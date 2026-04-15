"use client"

import { useState, useEffect } from "react"
import { getUserProfile, updateUserProfile, toggleUserActive } from "../api/auth"
import { Save, Power } from "lucide-react"
import LoadingSpinner from "../components/LoadingSpinner"
import Alert from "../components/Alert"

const UserProfile = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    currentPassword: "",
    newPassword: "",
  })
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    const fetchUserProfile = async () => {
      setLoading(true)
      setError("")

      try {
        const userData = await getUserProfile()
        setFormData({
          username: userData.username || "",
          email: userData.email || "",
          currentPassword: "",
          newPassword: "",
        })
        setIsActive(userData.isActive)
      } catch (err) {
        setError("Failed to load user profile. Please try again later.")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchUserProfile()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Only include fields that have values
    const updateData = {}
    if (formData.username) updateData.username = formData.username
    if (formData.email) updateData.email = formData.email
    if (formData.newPassword) {
      if (!formData.currentPassword) {
        setError("Current password is required to set a new password")
        return
      }
      updateData.currentPassword = formData.currentPassword
      updateData.newPassword = formData.newPassword
    }

    setUpdating(true)
    setError("")
    setSuccessMessage("")

    try {
      await updateUserProfile(updateData)
      setSuccessMessage("Profile updated successfully")

      // Clear password fields after successful update
      setFormData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
      }))
    } catch (err) {
      setError(err.msg || "Failed to update profile. Please try again.")
      console.error(err)
    } finally {
      setUpdating(false)
    }
  }

  const handleToggleActive = async () => {
    if (
      !window.confirm(
        isActive
          ? "Are you sure you want to deactivate your account? You can reactivate it later."
          : "Are you sure you want to reactivate your account?",
      )
    ) {
      return
    }

    try {
      const response = await toggleUserActive()
      setIsActive(response.isActive)
      setSuccessMessage(`Account ${response.isActive ? "activated" : "deactivated"} successfully`)
    } catch (err) {
      setError(err.msg || "Failed to update account status. Please try again.")
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-80">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Your Profile</h1>
        <p className="text-gray-600 text-lg">Manage your account information</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError("")} className="mb-8" />}
      {successMessage && (
        <Alert type="success" message={successMessage} onClose={() => setSuccessMessage("")} className="mb-8" />
      )}

      <div className="bg-white shadow-md rounded-lg overflow-hidden p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-base font-medium text-gray-700 mb-2">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
              placeholder="Your username"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-base font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
              placeholder="Your email"
            />
          </div>

          <div className="border-t border-gray-200 pt-6 mt-8">
            <h2 className="text-xl font-medium text-gray-800 mb-4">Change Password</h2>

            <div>
              <label htmlFor="currentPassword" className="block text-base font-medium text-gray-700 mb-2">
                Current Password
              </label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={formData.currentPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
                placeholder="Enter your current password"
              />
            </div>

            <div className="mt-6">
              <label htmlFor="newPassword" className="block text-base font-medium text-gray-700 mb-2">
                New Password
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
                placeholder="Enter a new password"
              />
              <p className="text-sm text-gray-500 mt-2">Must be at least 6 characters long</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center pt-6 gap-4">
            <button
              type="button"
              onClick={handleToggleActive}
              className={`px-6 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 flex items-center text-base font-medium ${
                isActive
                  ? "bg-red-100 text-red-700 hover:bg-red-200 focus:ring-red-500"
                  : "bg-green-100 text-green-700 hover:bg-green-200 focus:ring-green-500"
              }`}
            >
              <Power className="h-5 w-5 mr-3" />
              {isActive ? "Deactivate Account" : "Reactivate Account"}
            </button>

            <button
              type="submit"
              disabled={updating}
              className="bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 flex items-center text-base font-medium"
            >
              {updating ? (
                <LoadingSpinner size="small" />
              ) : (
                <>
                  <Save className="h-5 w-5 mr-3" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserProfile
