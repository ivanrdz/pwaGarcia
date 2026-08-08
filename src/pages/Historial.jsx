import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { supabase, CATEGORIAS, ESTATUS, getCatEmoji, getCatLabel } from '../lib/supabase'
import StatusBadge from '../components/StatusBadge'

export default function Historial() {
  const [reportes, setReportes] = useState([])
  const [loading, setLoading] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('')
  const [filtroEstatus, setFiltroEstatus] = useState('')

  const fetchReportes = useCallback(async () => {
    setLoading(true)
    let query = supabase.from('reportes').select('*').order('created_at', { ascending: false })
    if (filtroCategoria) query = query.eq('categoria', filtroCategoria)
    if (filtroEstatus)   query = query.eq('estatus', filtroEstatus)
    if (busqueda.trim()) {
      query = query.or(
        `titulo.ilike.%${busqueda}%,descripcion.ilike.%${busqueda}%,direccion.ilike.%${busqueda}%,nombre_vecino.ilike.%${busqueda}%`
      )
    }
    const { data } = await query
    setReportes(data || [])
    setLoading(false)
  }, [busqueda, filtroCategoria, filtroEstatus])

  useEffect(() => {
    const t = setTimeout(fetchReportes, 350)
    return () => clearTimeout(t)
  }, [fetchReportes])

  function limpiarFiltros() {
    setBusqueda('')
    setFiltroCategoria('')
    setFiltroEstatus('')
  }

  const hayFiltros = busqueda || filtroCategoria || filtroEstatus

  return (
    <div className="px-4 pt-4 pb-8 space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Historial de reportes</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Busca y filtra todos los reportes del municipio.</p>
      </div>

      {/* Buscador */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-base">🔍</span>
        <input
          type="search"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          placeholder="Buscar por título, dirección, vecino..."
          className="w-full pl-9 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-400"
        />
      </div>

      {/* Filtro categoría */}
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Categoría</p>
        <div className="flex gap-2 flex-wrap">
          <PillBtn active={!filtroCategoria} onClick={() => setFiltroCategoria('')}>Todas</PillBtn>
          {CATEGORIAS.map(c => (
            <PillBtn key={c.id} active={filtroCategoria === c.id} onClick={() => setFiltroCategoria(filtroCategoria === c.id ? '' : c.id)}>
              {c.emoji} {c.label}
            </PillBtn>
          ))}
        </div>
      </div>

      {/* Filtro estatus */}
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Estatus</p>
        <div className="flex gap-2 flex-wrap">
          <PillBtn active={!filtroEstatus} onClick={() => setFiltroEstatus('')}>Todos</PillBtn>
          {Object.entries(ESTATUS).map(([k, v]) => (
            <PillBtn key={k} active={filtroEstatus === k} onClick={() => setFiltroEstatus(filtroEstatus === k ? '' : k)}>
              {v.label}
            </PillBtn>
          ))}
        </div>
      </div>

      {/* Resultado + limpiar */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {loading ? 'Buscando...' : `${reportes.length} resultado${reportes.length !== 1 ? 's' : ''}`}
        </p>
        {hayFiltros && (
          <button onClick={limpiarFiltros} className="text-xs text-brand-600 dark:text-brand-400 font-medium hover:underline">
            ✕ Limpiar filtros
          </button>
        )}
      </div>

      {/* Tabla */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : reportes.length === 0 ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <p className="text-4xl mb-3">🔎</p>
          <p className="font-medium">Sin resultados</p>
          <p className="text-sm mt-1">Intenta con otros términos o filtros.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">Categoría</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">Título</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap hidden sm:table-cell">Dirección</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">Estatus</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap hidden md:table-cell">Fecha</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {reportes.map(r => (
                <tr key={r.id} className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="text-base" title={getCatLabel(r.categoria)}>{getCatEmoji(r.categoria)}</span>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-medium text-gray-800 dark:text-gray-100 line-clamp-1">{r.titulo}</p>
                    {r.nombre_vecino && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">👤 {r.nombre_vecino}</p>
                    )}
                  </td>
                  <td className="px-3 py-3 hidden sm:table-cell">
                    <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-1 max-w-[160px]">
                      {r.direccion || <span className="text-gray-300 dark:text-gray-600">—</span>}
                    </p>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <StatusBadge estatus={r.estatus} />
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap hidden md:table-cell">
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {new Date(r.created_at).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Link
                      to={`/reporte/${r.id}`}
                      className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline whitespace-nowrap"
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function PillBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
        active
          ? 'bg-brand-600 text-white border-brand-600'
          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-gray-400'
      }`}
    >
      {children}
    </button>
  )
}
