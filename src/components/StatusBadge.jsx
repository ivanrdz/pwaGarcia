import { ESTATUS } from '../lib/supabase'

export default function StatusBadge({ estatus }) {
  const info = ESTATUS[estatus] || ESTATUS.pendiente
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${info.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${info.dot}`} />
      {info.label}
    </span>
  )
}
