import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, CATEGORIAS, ESTATUS, getCatEmoji, getCatLabel } from '../lib/supabase'
import StatusBadge from '../components/StatusBadge'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'garcia2024'

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('admin_auth') === 'true')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  const [reportes, setReportes] = useState([])
  const [loading, setLoading] = useState(false)
  const [filtro, setFiltro] = useState({ categoria: '', estatus: '' })

  function login() {
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('admin_auth', 'true')
      setAuthed(true)
    } else {
      setLoginError('Contraseña incorrecta.')
    }
  }

  function logout() {
    sessionStorage.removeItem('admin_auth')
    setAuthed(false)
  }

  useEffect(() => {
    if (authed) fetchReportes()
  }, [authed, filtro])

  async function fetchReportes() {
    setLoading(true)
    let query = supabase.from('reportes').select('*').order('created_at', { ascending: false })
    if (filtro.categoria) query = query.eq('categoria', filtro.categoria)
    if (filtro.estatus)   query = query.eq('estatus', filtro.estatus)
    const { data } = await query
    setReportes(data || [])
    setLoading(false)
  }

  const stats = {
    total:      reportes.length,
    pendiente:  reportes.filter(r => r.estatus === 'pendiente').length,
    en_proceso: reportes.filter(r => r.estatus === 'en_proceso').length,
    resuelto:   reportes.filter(r => r.estatus === 'resuelto').length,
  }

  const inputCls = "w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-400"
  const selectCls = "flex-1 text-sm border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-400"

  if (!authed) {
    return (
      <div className="px-4 pt-16 flex flex-col items-center">
        <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center text-3xl mb-4">🔐</div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-1">Panel administrativo</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 text-center">Acceso exclusivo para el municipio de García.</p>
        <div className="w-full max-w-xs space-y-3">
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && login()}
            placeholder="Contraseña"
            className={inputCls}
          />
          {loginError && <p className="text-red-500 text-xs text-center">{loginError}</p>}
          <button onClick={login} className="w-full bg-brand-600 text-white font-semibold py-3 rounded-xl hover:bg-brand-700 transition">
            Entrar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pt-4 pb-8 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Panel Admin</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">García Reporta</p>
        </div>
        <button onClick={logout} className="text-sm text-gray-400 hover:text-red-500 transition">Salir</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Total',      val: stats.total,      color: 'text-gray-700 dark:text-gray-200' },
          { label: 'Pendientes', val: stats.pendiente,  color: 'text-yellow-600' },
          { label: 'En proceso', val: stats.en_proceso, color: 'text-blue-600' },
          { label: 'Resueltos',  val: stats.resuelto,   color: 'text-brand-600' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl p-2 text-center shadow-sm border border-gray-100 dark:border-gray-700">
            <p className={`text-xl font-bold ${s.color}`}>{s.val}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <select value={filtro.categoria} onChange={e => setFiltro(f => ({ ...f, categoria: e.target.value }))} className={selectCls}>
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
        </select>
        <select value={filtro.estatus} onChange={e => setFiltro(f => ({ ...f, estatus: e.target.value }))} className={selectCls}>
          <option value="">Todos los estatus</option>
          {Object.entries(ESTATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-xs text-gray-500 dark:text-gray-400">
                <th className="text-left px-3 py-2 font-medium">Cat.</th>
                <th className="text-left px-3 py-2 font-medium">Título / Vecino</th>
                <th className="text-left px-3 py-2 font-medium hidden sm:table-cell">Dirección</th>
                <th className="text-left px-3 py-2 font-medium">Estatus</th>
                <th className="text-left px-3 py-2 font-medium hidden md:table-cell">Fecha</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {reportes.map(r => (
                <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition">
                  <td className="px-3 py-2.5 text-lg leading-none">{getCatEmoji(r.categoria)}</td>
                  <td className="px-3 py-2.5 max-w-[160px]">
                    <p className="font-medium text-gray-800 dark:text-gray-100 truncate">{r.titulo}</p>
                    {r.nombre_vecino && <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{r.nombre_vecino}</p>}
                  </td>
                  <td className="px-3 py-2.5 hidden sm:table-cell text-xs text-gray-400 dark:text-gray-500 max-w-[140px] truncate">
                    {r.direccion || '—'}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge estatus={r.estatus} />
                  </td>
                  <td className="px-3 py-2.5 hidden md:table-cell text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
                    {new Date(r.created_at).toLocaleDateString('es-MX', { day:'2-digit', month:'short' })}
                  </td>
                  <td className="px-3 py-2.5">
                    <Link
                      to={`/admin/reporte/${r.id}`}
                      className="text-xs text-brand-600 dark:text-brand-400 font-medium hover:underline whitespace-nowrap"
                    >
                      Gestionar →
                    </Link>
                  </td>
                </tr>
              ))}
              {reportes.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 dark:text-gray-500 py-10 text-sm">
                    No hay reportes con estos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  )
}
