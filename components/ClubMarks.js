export default function ClubMarks({homeTeam, awayTeam, variant = 'default', priority = false}) {
  if (!homeTeam || !awayTeam) return null

  const teams = [homeTeam, awayTeam]
  // Calendar lists can contain hundreds of fixtures; only priority images load eagerly.
  const eager = priority

  return (
    <div className={`club-marks club-marks-${variant}`} aria-hidden="true">
      {teams.map((team) => (
        <span className="club-mark" key={team+'-'+teams.indexOf(team)} title={team}>
          <img
            src={`/api/club-mark?team=${encodeURIComponent(team)}&v=6`}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
          />
        </span>
      ))}
    </div>
  )
}
