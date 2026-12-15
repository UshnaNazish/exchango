import { ArrowRight, GraduationCap, Handshake, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from '../components/common/Avatar'
import Button from '../components/common/Button'
import Logo from '../components/common/Logo'
import MatchScore from '../components/common/MatchScore'
import { SkillGroup } from '../components/common/SkillBadge'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { countReciprocalPairs, getReciprocalMatch } from '../services/matchingService'
import { coverClass } from '../utils/avatars'

const FEATURED = ['ushna@exchango.dev', 'ali@exchango.dev', 'sara@exchango.dev', 'hania@exchango.dev']

function popularSkills(students) {
  const counts = new Map()
  students.forEach((student) => {
    student.offeredSkills.forEach((skill) => {
      const current = counts.get(skill.name) || { name: skill.name, category: skill.category, count: 0 }
      current.count += 1
      counts.set(skill.name, current)
    })
  })
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export default function LandingPage() {
  usePageTitle('')
  const { user } = useAuth()
  const { students } = useApp()
  const ushna = students.find((student) => student.email === 'ushna@exchango.dev')
  const ali = students.find((student) => student.email === 'ali@exchango.dev')
  const heroMatch = ushna && ali ? getReciprocalMatch(ushna, ali) : null
  const featured = FEATURED.map((email) => students.find((student) => student.email === email)).filter(Boolean)
  const skills = popularSkills(students)
  const universities = new Set(students.map((student) => student.university)).size
  const offeredCount = new Set(students.flatMap((student) => student.offeredSkills.map((skill) => skill.name.toLowerCase()))).size
  const pairs = countReciprocalPairs(students)
  const primaryHref = user ? '/dashboard' : '/signup'

  return (
    <div className="min-h-screen bg-[#f3f6fb] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 lg:flex">
            <a href="#how-it-works" className="hover:text-indigo-700">How it works</a>
            <a href="#popular-skills" className="hover:text-indigo-700">Popular skills</a>
            <a href="#students" className="hover:text-indigo-700">Students</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Button to="/dashboard" size="sm">Go to dashboard</Button>
            ) : (
              <>
                <Button to="/login" variant="ghost" size="sm">Log in</Button>
                <Button to="/signup" size="sm">Get started</Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold tracking-wide text-indigo-700 uppercase">
              <Sparkles size={14} /> No money changes hands
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-6xl sm:leading-[1.05]">
              Teach what you know. Learn what you love.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Exchango is a marketplace where university students trade skills. You teach something you already do well, and a classmate teaches you something you want next.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to={primaryHref} size="lg">
                Get started <ArrowRight size={18} />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => document.querySelector('#popular-skills')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explore skills
              </Button>
            </div>
          </div>

          <div className="float-card relative">
            <div className="absolute -top-6 -left-4 hidden rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-lg ring-1 ring-slate-200 sm:block">
              Reciprocal only
            </div>
            <div className="rounded-[28px] bg-white p-6 shadow-2xl shadow-indigo-500/10 ring-1 ring-slate-200">
              {heroMatch ? (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold tracking-[0.16em] text-indigo-600 uppercase">Live match</p>
                      <h2 className="mt-1 text-xl font-bold">Ushna and Ali can trade</h2>
                    </div>
                    <MatchScore value={heroMatch.percentage} />
                  </div>
                  <div className="mt-5 space-y-4">
                    {[ushna, ali].map((student) => (
                      <div key={student.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                        <Avatar name={student.fullName} src={student.avatarUrl} />
                        <div>
                          <p className="font-semibold">{student.fullName}</p>
                          <p className="text-sm text-slate-500">
                            Teaches {student.offeredSkills.map((skill) => skill.name).join(', ')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    Ushna teaches {heroMatch.youTeach.map((skill) => skill.name).join(', ')}. Ali teaches {heroMatch.youLearn.map((skill) => skill.name).join(', ')}.
                  </p>
                </>
              ) : (
                <div>
                  <h2 className="text-xl font-bold">Find a two-way skill trade</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">Matches are calculated from student profiles, not a fixed list.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            [students.length, 'Students'],
            [offeredCount, 'Skills offered'],
            [pairs, 'Reciprocal pairs'],
            [universities, 'Universities'],
          ].map(([value, label]) => (
            <div key={label} className="rounded-3xl bg-white px-5 py-6 shadow-sm ring-1 ring-slate-200">
              <p className="text-3xl font-extrabold tracking-tight text-slate-950">{value}</p>
              <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
            </div>
          ))}
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-extrabold tracking-tight">How it works</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              [GraduationCap, 'List your skills', 'Separate what you can teach from what you want to learn. Add or remove skills any time.'],
              [Sparkles, 'Find a reciprocal match', 'Exchango pairs you only when each person offers a skill the other actually wants.'],
              [Handshake, 'Exchange and finish', 'Send a request, accept it, and mark the swap complete when you have both learned something.'],
            ].map(([Icon, title, text], index) => (
              <article key={title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Icon size={22} />
                </div>
                <p className="mt-4 text-xs font-bold tracking-[0.16em] text-slate-400 uppercase">Step {index + 1}</p>
                <h3 className="mt-1 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="students" className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Featured students</h2>
              <p className="mt-2 text-slate-500">Real profiles from the demo campus, including the Graphic Designing and Python pair.</p>
            </div>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {featured.map((student) => (
              <Link
                key={student.id}
                to={user ? `/profile/${student.id}` : '/signup'}
                className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className={`h-16 bg-gradient-to-r ${coverClass(student.id)}`} />
                <div className="px-4 pb-4">
                  <div className="-mt-6">
                    <Avatar name={student.fullName} src={student.avatarUrl} />
                  </div>
                  <h3 className="mt-3 font-bold">{student.fullName}</h3>
                  <p className="text-sm text-slate-500">{student.university}</p>
                  <div className="mt-3">
                    <SkillGroup title="Teaches" skills={student.offeredSkills} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section id="popular-skills" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-extrabold tracking-tight">Popular skills</h2>
          <p className="mt-2 max-w-2xl text-slate-500">Counted from skills students currently offer. Search these same names inside the marketplace.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span key={skill.name} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200">
                {skill.name}
                <span className="ml-2 text-indigo-600">{skill.count}</span>
              </span>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="overflow-hidden rounded-[32px] bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-12 text-white sm:px-10">
            <div className="flex items-center gap-2 text-indigo-100">
              <Users size={18} />
              <span className="text-sm font-semibold">Free for students</span>
            </div>
            <h2 className="mt-3 max-w-xl text-3xl font-extrabold tracking-tight">Bring a skill. Leave with a new one.</h2>
            <p className="mt-3 max-w-xl text-indigo-100">Create a profile, meet a reciprocal partner, and keep every exchange on your dashboard.</p>
            <Link
              to={primaryHref}
              className="mt-6 inline-flex h-12 items-center rounded-xl bg-white px-5 text-base font-semibold text-indigo-700"
            >
              {user ? 'Open your dashboard' : 'Create your profile'}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Logo />
          <p className="text-sm text-slate-500">Exchango · Teach what you know. Learn what you love.</p>
          <div className="flex gap-4 text-sm font-semibold text-slate-600">
            <Link to="/login">Log in</Link>
            <Link to="/signup">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
