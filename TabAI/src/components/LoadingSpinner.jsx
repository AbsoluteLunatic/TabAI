const LoadingSpinner = ({ size = "medium" }) => {
  const sizeClasses = {
    small: "h-5 w-5",
    medium: "h-10 w-10",
    large: "h-16 w-16",
  }

  return (
    <div className="flex justify-center items-center">
      <div className={`animate-spin rounded-full border-t-3 border-b-3 border-purple-600 ${sizeClasses[size]}`}></div>
    </div>
  )
}

export default LoadingSpinner
