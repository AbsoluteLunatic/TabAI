"use client"

import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import { getTabById } from "../api/tabs"
import { ArrowLeft } from "lucide-react"
import LoadingSpinner from "../components/LoadingSpinner"
import Alert from "../components/Alert"
import TabRenderer from "../components/TabRenderer"

const TabViewer = () => {
  const { id } = useParams()
  const [tab, setTab] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchTab = async () => {
      setLoading(true)
      setError("")

      try {
        const data = await getTabById(id)
        setTab(data)
      } catch (err) {
        setError("Failed to load tab. It may not exist or you may not have permission to view it.")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchTab()
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-80">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Alert type="error" message={error} className="mb-8" />
        <div className="mt-6">
          <Link to="/" className="text-purple-600 hover:text-purple-800 flex items-center text-lg">
            <ArrowLeft className="h-5 w-5 mr-2" /> Back to Home
          </Link>
        </div>
      </div>
    )
  }

  if (!tab) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-16">
          <h3 className="text-2xl font-medium text-gray-900 mb-3">Tab not found</h3>
          <Link to="/" className="text-purple-600 hover:text-purple-800 text-lg font-medium">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <Link to="/" className="text-purple-600 hover:text-purple-800 flex items-center text-lg">
          <ArrowLeft className="h-5 w-5 mr-2" /> Back to Home
        </Link>
      </div>

      {/* Title Section */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">{tab.song_name}</h1>
        <p className="text-2xl text-gray-600">by {tab.artist_name}</p>
      </div>

      {/* Tab Renderer */}
      {tab.tab_file && <TabRenderer tabData={tab.tab_file} />}
    </div>
  )
}

export default TabViewer
