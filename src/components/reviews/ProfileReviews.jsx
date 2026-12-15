import { Link } from 'react-router-dom'
import { Quote } from 'lucide-react'
import Avatar from '../common/Avatar'
import { formatDate } from '../../utils/format'

export default function ProfileReviews({ student, reviews, students }) {
  const received = reviews.filter((review) => review.subjectId === student.id)

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Quote size={18} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Reviews</h2>
          <p className="text-sm text-slate-500">
            Written after a completed exchange. Anyone who opens this profile can read them.
          </p>
        </div>
      </div>
      {received.length ? (
        <ul className="mt-5 space-y-3">
          {received.map((review) => {
            const author = students.find((item) => item.id === review.authorId)
            return (
              <li key={review.id} className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={author?.fullName || 'Student'} src={author?.avatarUrl} size="sm" />
                  <div className="min-w-0">
                    <Link to={`/profile/${review.authorId}`} className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-700">
                      {author?.fullName || 'Student'}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {review.skillName ? `Learned ${review.skillName}` : 'Completed exchange'} · {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-700">“{review.body}”</p>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-5 rounded-2xl bg-slate-50 px-4 py-5 text-sm text-slate-500">
          No reviews yet. A review shows up here after a partner marks an exchange complete and writes one line.
        </p>
      )}
    </section>
  )
}
