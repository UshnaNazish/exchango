import Button from '../components/common/Button'
import Logo from '../components/common/Logo'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f3f6fb] px-4 text-center">
      <Logo />
      <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-slate-950">That page is not on Exchango</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">The link may be outdated. Head home or open your dashboard.</p>
      <div className="mt-6 flex gap-2">
        <Button to="/" variant="secondary">
          Home
        </Button>
        <Button to="/dashboard">Dashboard</Button>
      </div>
    </div>
  )
}
