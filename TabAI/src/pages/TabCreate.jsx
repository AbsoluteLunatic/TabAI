"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { createTab } from "../api/tabs"
import { Music, LinkIcon } from "lucide-react"
import LoadingSpinner from "../components/LoadingSpinner"
import Alert from "../components/Alert"

const TabCreate = () => {
  const [formData, setFormData] = useState({
    song_name: "",
    artist_name: "",
    ytlink: "",
    isPublic: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const validateYoutubeUrl = (url) => {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/
    return youtubeRegex.test(url)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateYoutubeUrl(formData.ytlink)) {
      setError("Please enter a valid YouTube URL")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await createTab(formData)
      navigate(`/tab/${response._id}`)
    } catch (err) {
      setError(err.msg || "Failed to create tab. Please try again.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-3">Create a New Tab</h1>
        <p className="text-gray-600 text-lg">Generate a guitar tab from a YouTube video</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError("")} className="mb-8" />}

      <div className="bg-white shadow-md rounded-lg overflow-hidden p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="song_name" className="block text-base font-medium text-gray-700 mb-2">
              Song Name
            </label>
            <input
              id="song_name"
              name="song_name"
              type="text"
              value={formData.song_name}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
              placeholder="Enter song name"
              required
            />
          </div>

          <div>
            <label htmlFor="artist_name" className="block text-base font-medium text-gray-700 mb-2">
              Artist Name
            </label>
            <input
              id="artist_name"
              name="artist_name"
              type="text"
              value={formData.artist_name}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
              placeholder="Enter artist name"
              required
            />
          </div>

          <div>
            <label htmlFor="ytlink" className="block text-base font-medium text-gray-700 mb-2">
              YouTube Link
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <LinkIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="ytlink"
                name="ytlink"
                type="url"
                value={formData.ytlink}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-base"
                placeholder="https://www.youtube.com/watch?v=..."
                required
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">Paste a YouTube link to the song you want to create a tab for</p>
          </div>

          <div className="flex items-center mt-6">
            <input
              id="isPublic"
              name="isPublic"
              type="checkbox"
              checked={formData.isPublic}
              onChange={handleChange}
              className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            <label htmlFor="isPublic" className="ml-3 block text-base text-gray-700">
              Make this tab public
            </label>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 mt-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-6 w-6 text-yellow-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-base text-yellow-700">
                  Tab generation may take a few minutes. Please be patient after submission.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors duration-300 flex items-center justify-center text-base font-medium mt-8"
          >
            {loading ? (
              <>
                <LoadingSpinner size="small" />
                <span className="ml-3">Generating Tab...</span>
              </>
            ) : (
              <>
                <Music className="h-5 w-5 mr-3" />
                Generate Tab
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default TabCreate
