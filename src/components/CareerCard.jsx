function CareerCard({ recommendation }) {
  return (
    <div className="rounded-3xl bg-slate-900 p-4 text-white shadow-sm">
      <h4 className="text-lg font-semibold">{recommendation.domain}</h4>
      <p className="mt-2 text-sm text-slate-300">{recommendation.explanation}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {recommendation.matching_traits.map((trait) => (
          <span key={trait} className="rounded-full bg-white/10 px-2 py-1 text-xs text-slate-200">
            {trait}
          </span>
        ))}
      </div>
    </div>
  )
}

export default CareerCard
