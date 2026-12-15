export default function FullPageLoader({ label = 'Loading Exchango' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f3f6fb]">
      <div className="h-11 w-11 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  )
}
