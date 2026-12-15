import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

export function useMe() {
  const { user } = useAuth()
  const { students } = useApp()
  if (!user) return null
  return students.find((student) => student.id === user.id) || user
}
