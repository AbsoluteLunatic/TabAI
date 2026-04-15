import api from "./axios"

export const getAllUsers = async (page = 1, sortBy = "createdAt", sortOrder = "desc") => {
  try {
    const response = await api.get(`/users/all?page=${page}&sortBy=${sortBy}&sortOrder=${sortOrder}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to fetch users" }
  }
}

export const getUserById = async (id) => {
  try {
    const response = await api.get(`/users/${id}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to fetch user" }
  }
}

export const deleteUser = async (id) => {
  try {
    const response = await api.delete(`/users/${id}`)
    return response.data
  } catch (error) {
    throw error.response?.data || { msg: "Failed to delete user" }
  }
}
