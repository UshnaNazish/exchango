import { useMemo } from 'react'
import { ArrowLeftRight, Award, BookOpen, Inbox, Sparkles, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import QuickActions from '../components/dashboard/QuickActions'
import RecentActivity from '../components/dashboard/RecentActivity'
import RecentRequests from '../components/dashboard/RecentRequests'
import RecommendedMatches from '../components/dashboard/RecommendedMatches'
import SkillsOverview from '../components/dashboard/SkillsOverview'
import StatsGrid from '../components/dashboard/StatsGrid'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'
import { deriveActivities } from '../utils/activity'
import { greeting, plural } from '../utils/format'
import { findReciprocalMatches } from '../services/matchingService'

export default function DashboardPage() {
  usePageTitle('Dashboard')
  const me = useMe()
  const { students, requests, exchanges } = useApp()

  const matches = useMemo(() => (me ? findReciprocalMatches(me, students) : []), [me, students])
  const pending = requests.filter((request) => (request.senderId === me?.id || request.receiverId === me?.id) && request.status === 'pending')
  const mine = exchanges.filter((exchange) => exchange.studentAId === me?.id || exchange.studentBId === me?.id)
  const active = mine.filter((exchange) => exchange.status === 'active')
  const completed = mine.filter((exchange) => exchange.status === 'completed')
  const activity = useMemo(() => {
    const items = deriveActivities(me?.id, { students, requests, exchanges })
    if (me?.notifications?.updates === false) {
      return items.filter((item) => !['accepted', 'completed', 'rejected'].includes(item.type))
    }
    return items
  }, [me?.id, me?.notifications?.updates, students, requests, exchanges])

  if (!me) return null

  const needsSkills = me.offeredSkills.length === 0 || me.desiredSkills.length === 0
  const stats = [
    { label: 'Skills Offered', value: me.offeredSkills.length, hint: 'You can teach', icon: BookOpen, tone: 'indigo' },
    { label: 'Skills Wanted', value: me.desiredSkills.length, hint: 'You want to learn', icon: Target, tone: 'violet' },
    { label: 'Available Matches', value: matches.length, hint: 'Reciprocal partners', icon: Sparkles, tone: 'fuchsia' },
    { label: 'Pending Requests', value: pending.length, hint: 'Waiting for a response', icon: Inbox, tone: 'amber' },
    { label: 'Active Exchanges', value: active.length, hint: 'In progress', icon: ArrowLeftRight, tone: 'sky' },
    { label: 'Completed Exchanges', value: completed.length, hint: 'Finished swaps', icon: Award, tone: 'emerald' },
  ]

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-800 via-indigo-600 to-cyan-800 p-6 text-white shadow-xl shadow-indigo-500/20 sm:p-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-100">{greeting(me.fullName)}</p>
            <h1 className="mt-1 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl">Teach what you know. Learn what you love.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              {matches.length
                ? `You have ${plural(matches.length, 'reciprocal match', 'reciprocal matches')} based on the skills on your profile. No fees — just a fair trade.`
                : 'Add a skill you can teach and one you want to learn. Exchango only recommends a partner when the trade goes both ways.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/matches" className="inline-flex h-11 items-center rounded-xl bg-white px-4 text-sm font-semibold text-indigo-700">
              Find matches
            </Link>
            <Link to="/marketplace" className="inline-flex h-11 items-center rounded-xl bg-white/15 px-4 text-sm font-semibold text-white ring-1 ring-white/30">
              Browse skills
            </Link>
          </div>
        </div>
      </section>

      <StatsGrid stats={stats} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <RecommendedMatches matches={matches} needsSkills={needsSkills} />
          <RecentRequests requests={requests} userId={me.id} students={students} />
        </div>
        <div className="space-y-6">
          <QuickActions />
          <RecentActivity items={activity} />
        </div>
      </div>

      <SkillsOverview me={me} students={students} />
    </div>
  )
}
