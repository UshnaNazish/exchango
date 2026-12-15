import { useMemo } from 'react'
import { Sparkles } from 'lucide-react'
import MatchCard from '../components/matching/MatchCard'
import EmptyState from '../components/common/EmptyState'
import PageHeader from '../components/common/PageHeader'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'
import { findReciprocalMatches } from '../services/matchingService'

export default function MatchesPage() {
  usePageTitle('Find Matches')
  const me = useMe()
  const { students } = useApp()
  const matches = useMemo(() => (me ? findReciprocalMatches(me, students) : []), [me, students])
  const needsSkills = !me?.offeredSkills.length || !me?.desiredSkills.length

  return (
    <div>
      <PageHeader
        eyebrow="Reciprocal matching"
        title="Find Matches"
        description="A match exists only when you offer a skill they want and they offer a skill you want. One-sided interest is left out."
      />
      <div className="mb-5 rounded-2xl bg-indigo-50 px-4 py-3 text-sm leading-6 text-indigo-800">
        {me ? (
          <>
            <strong>{me.fullName.split(' ')[0]}</strong> currently has {matches.length} reciprocal {matches.length === 1 ? 'match' : 'matches'}. The percentage
            shows how much of each wishlist the other person can cover.
          </>
        ) : null}
      </div>
      {matches.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {matches.map((match) => (
            <MatchCard key={match.student.id} match={match} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title={needsSkills ? 'Add both sides of a swap' : 'No reciprocal matches yet'}
          description={
            needsSkills
              ? 'You need at least one skill you can teach and one skill you want to learn before a mutual match is possible.'
              : 'None of the current students complete a two-way trade with your lists. Try adding another skill you want to learn.'
          }
          actionLabel="Update profile"
          to="/profile"
        />
      )}
    </div>
  )
}
