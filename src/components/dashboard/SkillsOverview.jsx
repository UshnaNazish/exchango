import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CATEGORIES, CATEGORY_LABELS } from '../../data/constants'
import { SkillGroup } from '../common/SkillBadge'

export default function SkillsOverview({ me, students }) {
  const data = CATEGORIES.map((category) => ({
    label: CATEGORY_LABELS[category],
    students: students.filter((student) => student.offeredSkills.some((skill) => skill.category === category)).length,
  })).filter((item) => item.students > 0)

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Your skills</h2>
        <p className="mb-5 text-sm text-slate-500">Offered skills and desired skills stay separate.</p>
        <div className="space-y-5">
          <SkillGroup title="You can teach" skills={me.offeredSkills} empty="Add a skill on your profile." />
          <SkillGroup title="You want to learn" skills={me.desiredSkills} empty="Add a skill you want to learn." />
        </div>
      </div>
      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Skills offered on campus</h2>
        <p className="mb-2 text-sm text-slate-500">Students who offer at least one skill in each category.</p>
        <div className="h-80">
          {data.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis type="category" dataKey="label" width={84} tick={{ fill: '#334155', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#eef4ff' }} />
                <Bar dataKey="students" fill="#1f45c4" radius={[0, 8, 8, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="pt-8 text-sm text-slate-500">No offered skills yet.</p>
          )}
        </div>
      </div>
    </section>
  )
}
