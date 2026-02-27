function FeedbackMessage({ feedback }) {
  if (!feedback) return null

  const isSuccess = feedback.type === 'success'

  return (
    <div
      className={`mb-4 rounded-xl border px-4 py-3 text-sm font-bold shadow-sm ${
        isSuccess
          ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
          : 'border-red-300 bg-red-50 text-red-700'
      }`}
    >
      {feedback.message}
    </div>
  )
}

export default FeedbackMessage
