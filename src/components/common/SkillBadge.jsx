import { CATEGORY_STYLES } from '../../data/constants'
import { cn } from '../../utils/format'

export function SkillBadge({ skill }) {
  const tone = CATEGORY_STYLES[skill.category] || CATEGORY_STYLES.Other
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', tone)}>
      {skill.name}
    </span>
  )
}

export function SkillGroup({ title, skills, empty = 'None yet' }) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">{title}</p>
      {skills?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <SkillBadge key={skill.id || skill.name} skill={skill} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400">{empty}</p>
      )}
    </div>
  )
}
