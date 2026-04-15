import api from "./axios"

export const getAllTabs = async (page = 1) => {
  try {
    const response = await api.get(`/tabs/all?page=${page}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to fetch tabs" }
  }
}

export const getTabById = async (id) => {
  try {
    const response = await api.get(`/tabs/${id}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to fetch tab" }
  }
}

export const getUserTabs = async () => {
  try {
    const response = await api.get("/tabs/mine")
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to fetch user tabs" }
  }
}

export const createTab = async (tabData) => {
  try {
    // Ensure userId is included in the request
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    const dataWithUserId = {
      ...tabData,
      userId: user.id || user._id, // Handle both id formats
    }

    const response = await api.post("/tabs/create", dataWithUserId)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to create tab" }
  }
}

export const deleteTab = async (id) => {
  try {
    const response = await api.delete(`/tabs/delete/${id}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to delete tab" }
  }
}

export const toggleTabPublicity = async (id) => {
  try {
    const response = await api.post(`/tabs/changePublicity/${id}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to toggle tab publicity" }
  }
}

export const searchTabs = async (query, page = 1) => {
  try {
    const response = await api.get(`/tabs/search?q=${encodeURIComponent(query)}&page=${page}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to search tabs" }
  }
}
