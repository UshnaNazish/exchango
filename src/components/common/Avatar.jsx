import { createAvatar } from '../../utils/avatars'
import { cn } from '../../utils/format'

const sizes = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
}

export default function Avatar({ name, src, size = 'md', className = '' }) {
  return (
    <img
      src={src || createAvatar(name)}
      alt={`${name || 'Student'} profile`}
      className={cn('rounded-full object-cover ring-2 ring-white', sizes[size], className)}
    />
  )
}
