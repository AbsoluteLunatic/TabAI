"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { getUserTabs, toggleTabPublicity, deleteTab } from "../api/tabs"
import { Eye, EyeOff, Trash2, Music, Plus } from "lucide-react"
import LoadingSpinner from "../components/LoadingSpinner"
import Alert from "../components/Alert"

const MyTabs = () => {
  const [tabs, setTabs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")

  const fetchTabs = async () => {
    setLoading(true)
    setError("")

    try {
      const data = await getUserTabs()
      setTabs(data)
    } catch (err) {
      setError("Failed to load your tabs. Please try again later.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTabs()
  }, [])

  const handleTogglePublicity = async (id) => {
    try {
      const response = await toggleTabPublicity(id)

      // Update the tab in the state
      setTabs(tabs.map((tab) => (tab._id === id ? { ...tab, isPublic: !tab.isPublic } : tab)))

      setSuccessMessage(`Tab is now ${response.isPublic ? "public" : "private"}`)
    } catch (err) {
      setError("Failed to update tab visibility. Please try again.")
      console.error(err)
    }
  }

  const handleDeleteTab = async (id) => {
    if (!window.confirm("Are you sure you want to delete this tab? This action cannot be undone.")) {
      return
    }

    try {
      await deleteTab(id)

      // Remove the tab from the state
      setTabs(tabs.filter((tab) => tab._id !== id))

      setSuccessMessage("Tab deleted successfully")
    } catch (err) {
      setError("Failed to delete tab. Please try again.")
      console.error(err)
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">My Tabs</h1>
        <Link
          to="/create"
          className="bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 flex items-center text-base font-medium"
        >
          <Plus className="h-5 w-5 mr-3" />
          Create New Tab
        </Link>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError("")} className="mb-8" />}
      {successMessage && (
        <Alert type="success" message={successMessage} onClose={() => setSuccessMessage("")} className="mb-8" />
      )}

      {loading ? (
        <div className="flex justify-center my-16">
          <LoadingSpinner size="large" />
        </div>
      ) : tabs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm">
          <Music className="h-16 w-16 mx-auto text-gray-400 mb-6" />
          <h3 className="text-2xl font-medium text-gray-900 mb-3">No tabs yet</h3>
          <p className="mt-2 text-gray-500 text-lg mb-6">You haven't created any tabs yet.</p>
          <Link
            to="/create"
            className="mt-6 inline-block bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 text-base font-medium"
          >
            Create Your First Tab
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <ul className="divide-y divide-gray-200">
            {tabs.map((tab) => (
              <li key={tab._id} className="hover:bg-gray-50">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="text-xl font-medium text-gray-900 mb-1">{tab.song_name}</h3>
                      <p className="text-base text-gray-500 mb-3">by {tab.artist_name}</p>
                      <div>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            tab.isPublic ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {tab.isPublic ? "Public" : "Private"}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-4">
                      <Link
                        to={`/tab/${tab._id}`}
                        className="text-purple-600 hover:text-purple-800 px-4 py-2 rounded border border-purple-200 hover:bg-purple-50 transition-colors duration-200 text-base font-medium"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => handleTogglePublicity(tab._id)}
                        className="text-blue-600 hover:text-blue-800 px-3 py-2 rounded flex items-center hover:bg-blue-50 transition-colors duration-200 border border-blue-200"
                        title={tab.isPublic ? "Make Private" : "Make Public"}
                      >
                        {tab.isPublic ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                      <button
                        onClick={() => handleDeleteTab(tab._id)}
                        className="text-red-600 hover:text-red-800 px-3 py-2 rounded flex items-center hover:bg-red-50 transition-colors duration-200 border border-red-200"
                        title="Delete Tab"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default MyTabs
