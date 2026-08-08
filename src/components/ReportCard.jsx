import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { getCatEmoji, getCatLabel } from '../lib/supabase'

export default function ReportCard({ reporte }) {
  const fecha = new Date(reporte.created_at).toLocaleDateString('es-MX', {
    day: '2-digit', month: 'short', year: 'numeric'
  })

  return (
    <Link
      to={`/reporte/${reporte.id}`}
      className="block bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition overflow-hidden"
    >
      <div className="flex gap-3 p-4">
        {reporte.foto_url ? (
          <img
            src={reporte.foto_url}
            alt="Foto del reporte"
            className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
          />
        ) : (
          <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-3xl flex-shrink-0">
            {getCatEmoji(reporte.categoria)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm leading-snug line-clamp-2">
              {reporte.titulo}
            </h3>
            <StatusBadge estatus={reporte.estatus} />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {getCatEmoji(reporte.categoria)} {getCatLabel(reporte.categoria)}
          </p>
          {reporte.direccion && (
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate">📍 {reporte.direccion}</p>
          )}
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{fecha}</p>
        </div>
      </div>
    </Link>
  )
}
