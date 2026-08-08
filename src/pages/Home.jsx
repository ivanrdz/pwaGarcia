import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, CATEGORIAS, ESTATUS } from '../lib/supabase'
import ReportCard from '../components/ReportCard'
import MapView from '../components/MapView'

export default function Home() {
  const [reportes, setReportes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtroCategoria, setFiltroCategoria] = useState('')
  const [filtroEstatus, setFiltroEstatus] = useState('')
  const [vistaLista, setVistaLista] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => { fetchReportes() }, [filtroCategoria, filtroEstatus])

  async function fetchReportes() {
    setLoading(true); setError(null)
    let query = supabase.from('reportes').select('*').order('created_at', { ascending: false })
    if (filtroCategoria) query = query.eq('categoria', filtroCategoria)
    if (filtroEstatus)   query = query.eq('estatus', filtroEstatus)
    const { data, error } = await query
    if (error) setError(error.message)
    else setReportes(data || [])
    setLoading(false)
  }

  const stats = {
    total:      reportes.length,
    pendiente:  reportes.filter(r => r.estatus === 'pendiente').length,
    en_proceso: reportes.filter(r => r.estatus === 'en_proceso').length,
    resuelto:   reportes.filter(r => r.estatus === 'resuelto').length,
  }

  const selectCls = "flex-1 text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-400"

  return (
    <div className="flex flex-col gap-3 pt-3 pb-6">

      {/* Stats strip + CTA */}
      <div className="px-4 flex items-center gap-2">
        <div className="flex gap-2 flex-1">
          {[
            { label: 'Pendientes', val: stats.pendiente,  color: 'text-yellow-600' },
            { label: 'En proceso', val: stats.en_proceso, color: 'text-blue-600'   },
            { label: 'Resueltos',  val: stats.resuelto,   color: 'text-brand-600'  },
          ].map(s => (
            <div key={s.label} className="flex-1 bg-white dark:bg-gray-800 rounded-xl px-2 py-2 text-center shadow-sm border border-gray-100 dark:border-gray-700">
              <p className={`text-lg font-bold leading-none ${s.color}`}>{s.val}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        <Link
          to="/nuevo"
          className="flex-shrink-0 bg-brand-600 text-white font-bold text-sm px-4 py-3 rounded-xl hover:bg-brand-700 transition text-center leading-tight"
        >
          +<br/>Reportar
        </Link>
      </div>

      {/* Mapa grande */}
      <div className="px-4">
        {loading ? (
          <div className="h-[52vh] bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <MapView reportes={reportes} className="h-[52vh]" />
        )}
      </div>

      {/* Toggle lista/mapa y filtros */}
      <div className="px-4 space-y-2">
        <div className="flex gap-2">
          <button
            onClick={() => setVistaLista(false)}
            className={`flex-1 text-sm py-2 rounded-lg font-medium transition ${!vistaLista ? 'bg-brand-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600'}`}
          >
            🗺️ Mapa
          </button>
          <button
            onClick={() => setVistaLista(true)}
            className={`flex-1 text-sm py-2 rounded-lg font-medium transition ${vistaLista ? 'bg-brand-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600'}`}
          >
            📋 Lista
          </button>
        </div>

        <div className="flex gap-2">
          <select value={filtroCategoria} onChange={e => setFiltroCategoria(e.target.value)} className={selectCls}>
            <option value="">Todas las categorías</option>
            {CATEGORIAS.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
          </select>
          <select value={filtroEstatus} onChange={e => setFiltroEstatus(e.target.value)} className={selectCls}>
            <option value="">Todos los estatus</option>
            {Object.entries(ESTATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 text-sm rounded-xl p-4">
          <p className="font-semibold mb-1">Error al cargar reportes</p>
          <p className="text-xs">{error}</p>
        </div>
      )}

      {/* Lista (visible solo en modo lista) */}
      {vistaLista && (
        <div className="px-4 space-y-3">
          {!loading && reportes.length === 0 ? (
            <div className="text-center py-10 text-gray-400 dark:text-gray-500">
              <p className="text-4xl mb-3">📭</p>
              <p className="font-medium">No hay reportes aún</p>
            </div>
          ) : (
            reportes.map(r => <ReportCard key={r.id} reporte={r} />)
          )}
        </div>
      )}
    </div>
  )
}
