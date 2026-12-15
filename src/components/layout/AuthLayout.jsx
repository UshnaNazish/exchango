import { Link } from 'react-router-dom'
import Logo from '../common/Logo'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-[#f3f6fb] lg:grid lg:grid-cols-2">
      <section className="mesh relative hidden flex-col justify-between p-10 text-slate-900 lg:flex">
        <Logo />
        <div className="max-w-md">
          <p className="text-sm font-semibold tracking-[0.16em] text-indigo-700 uppercase">Student skill exchange</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">Teach what you know. Learn what you love.</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Swap skills with other university students. No invoices, no hourly rates — a fair trade of knowledge.
          </p>
        </div>
        <p className="text-sm text-slate-500">Eight demo students are ready, including a perfect Graphic Design and Python match.</p>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Logo className="mb-8 lg:hidden" />
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-6 text-sm text-slate-500">{footer}</div> : null}
          <Link to="/" className="mt-6 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            Back to home
          </Link>
        </div>
      </section>
    </div>
  )
}
