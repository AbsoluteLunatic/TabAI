"use client"

import { useState, useEffect } from "react"
import { AlertCircle, CheckCircle, XCircle, Info } from "lucide-react"

const Alert = ({ type = "info", message, onClose, autoClose = true, duration = 5000, className = "" }) => {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (autoClose && isVisible) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        if (onClose) onClose()
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [autoClose, duration, isVisible, onClose])

  if (!isVisible) return null

  const handleClose = () => {
    setIsVisible(false)
    if (onClose) onClose()
  }

  const alertStyles = {
    info: {
      bg: "bg-blue-50",
      border: "border-blue-400",
      text: "text-blue-700",
      icon: <Info className="h-6 w-6 text-blue-400" />,
    },
    success: {
      bg: "bg-green-50",
      border: "border-green-400",
      text: "text-green-700",
      icon: <CheckCircle className="h-6 w-6 text-green-400" />,
    },
    error: {
      bg: "bg-red-50",
      border: "border-red-400",
      text: "text-red-700",
      icon: <AlertCircle className="h-6 w-6 text-red-400" />,
    },
    warning: {
      bg: "bg-yellow-50",
      border: "border-yellow-400",
      text: "text-yellow-700",
      icon: <Info className="h-6 w-6 text-yellow-400" />,
    },
  }

  const style = alertStyles[type] || alertStyles.info

  return (
    <div
      className={`${style.bg} ${style.border} ${style.text} border px-6 py-4 rounded-md relative mb-6 ${className}`}
      role="alert"
    >
      <div className="flex items-center">
        <div className="mr-3">{style.icon}</div>
        <div>
          <span className="block sm:inline text-base">{message}</span>
        </div>
      </div>
      <button onClick={handleClose} className="absolute top-4 right-4" aria-label="Close alert">
        <XCircle className="h-5 w-5" />
      </button>
    </div>
  )
}

export default Alert
