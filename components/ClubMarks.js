export default function ClubMarks({homeTeam, awayTeam, homeBadge, awayBadge, variant = 'default', priority = false}) {
  if (!homeTeam || !awayTeam) return null

  const teams = [homeTeam, awayTeam]
  const badges = [homeBadge, awayBadge]
  // Calendar lists can contain hundreds of fixtures; only priority images load eagerly.
  const eager = priority

  return (
    <div className={`club-marks club-marks-${variant}`} aria-hidden="true">
      {teams.map((team,index) => (
        <span className="club-mark" key={team+'-'+index} title={team}>
          <img
            src={badges[index] || `/api/club-mark?team=${encodeURIComponent(team)}&v=7`}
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
