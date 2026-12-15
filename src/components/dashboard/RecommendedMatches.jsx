import { Sparkles } from 'lucide-react'
import MatchCard from '../matching/MatchCard'
import Button from '../common/Button'
import EmptyState from '../common/EmptyState'

export default function RecommendedMatches({ matches, needsSkills }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Recommended matches</h2>
          <p className="text-sm text-slate-500">Calculated from your live skill lists.</p>
        </div>
        <Button to="/matches" variant="ghost" size="sm">
          View all
        </Button>
      </div>
      {matches.length ? (
        <div className="space-y-4">
          {matches.slice(0, 2).map((match) => (
            <MatchCard key={match.student.id} match={match} compact />
          ))}
        </div>
      ) : (
        <EmptyState
          compact
          icon={Sparkles}
          title={needsSkills ? 'Add both sides of a swap' : 'No reciprocal matches yet'}
          description={
            needsSkills
              ? 'List a skill you can teach and a skill you want to learn. One-sided profiles are not matched.'
              : 'When another student offers what you want and wants what you offer, they will show up here.'
          }
          actionLabel={needsSkills ? 'Update profile' : 'Browse marketplace'}
          to={needsSkills ? '/profile' : '/marketplace'}
        />
      )}
    </section>
  )
}
