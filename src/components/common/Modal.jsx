import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../utils/format'

export default function Modal({ open, title, description, onClose, children, footer, wide = false }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-end justify-center p-4 sm:items-center">
        <button type="button" className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]" aria-label="Close dialog" onClick={onClose} />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dialog-title"
          className={cn(
            'relative my-auto flex max-h-[min(90vh,100dvh-2rem)] w-full min-h-0 flex-col overflow-hidden rounded-3xl bg-white shadow-2xl',
            wide ? 'max-w-2xl' : 'max-w-lg',
          )}
        >
          <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6">
            <div>
              <h2 id="dialog-title" className="text-lg font-bold text-slate-900">
                {title}
              </h2>
              {description ? <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p> : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">{children}</div>
          {footer ? <div className="shrink-0 border-t border-slate-100 px-6 py-4">{footer}</div> : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}
