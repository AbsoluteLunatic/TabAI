import api from "./axios"

export const login = async (usernameOrEmail, password) => {
  try {
    const response = await api.post("/users/login", { usernameOrEmail, password })

    // Store token and user info in localStorage
    localStorage.setItem("token", response.data.token)
    localStorage.setItem("user", JSON.stringify(response.data.user))

    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Login failed" }
  }
}

export const register = async (userData) => {
  try {
    const response = await api.post("/users", userData)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Registration failed" }
  }
}

export const getUserProfile = async () => {
  try {
    const response = await api.get("/users/me")

    // Update localStorage with fresh user data
    if (response.data) {
      const currentUser = getCurrentUser()
      const updatedUser = { ...currentUser, ...response.data }
      localStorage.setItem("user", JSON.stringify(updatedUser))
    }

    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to fetch user profile" }
  }
}

export const updateUserProfile = async (userData) => {
  try {
    const response = await api.put("/users/me/edit", userData)

    // Update localStorage with any changes
    if (response.data) {
      const currentUser = getCurrentUser()
      if (currentUser) {
        // Update user data in localStorage if profile was updated successfully
        const updatedUser = { ...currentUser }
        if (userData.username) updatedUser.username = userData.username
        if (userData.email) updatedUser.email = userData.email
        localStorage.setItem("user", JSON.stringify(updatedUser))
      }
    }

    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to update profile" }
  }
}

export const toggleUserActive = async () => {
  try {
    const response = await api.put("/users/me/changeActive")

    // Update user active status in localStorage
    const currentUser = getCurrentUser()
    if (currentUser && response.data) {
      currentUser.isActive = response.data.isActive
      localStorage.setItem("user", JSON.stringify(currentUser))
    }

    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to toggle account status" }
  }
}

export const logout = () => {
  localStorage.removeItem("token")
  localStorage.removeItem("user")
}

export const isAuthenticated = () => {
  const token = localStorage.getItem("token")
  if (!token) return false

  try {
    // Check if token is expired (basic check)
    const payload = JSON.parse(atob(token.split(".")[1]))
    const currentTime = Date.now() / 1000

    if (payload.exp && payload.exp < currentTime) {
      // Token is expired, clean up
      logout()
      return false
    }

    return true
  } catch (error) {
    // Invalid token format, clean up
    logout()
    return false
  }
}

export const getCurrentUser = () => {
  const userStr = localStorage.getItem("user")
  if (!userStr) return null

  try {
    return JSON.parse(userStr)
  } catch (error) {
    // Invalid user data, clean up
    localStorage.removeItem("user")
    return null
  }
}

// Helper function to get user data from token (for debugging)
export const getUserFromToken = () => {
  const token = localStorage.getItem("token")
  if (!token) return null

  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    return {
      id: payload.id,
      role: payload.role,
      exp: payload.exp,
    }
  } catch (error) {
    return null
  }
}
