import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { supabase, getCatEmoji, getCatLabel, ESTATUS } from '../lib/supabase'
import StatusBadge from '../components/StatusBadge'
import StarRating from '../components/StarRating'

export default function ReportDetail() {
  const { id } = useParams()
  const [reporte, setReporte] = useState(null)
  const [historial, setHistorial] = useState([])
  const [comentarios, setComentarios] = useState([])
  const [calificaciones, setCalificaciones] = useState({ promedio: 0, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Comentario nuevo
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevoTexto, setNuevoTexto] = useState('')
  const [enviandoComentario, setEnviandoComentario] = useState(false)
  const [comentarioEnviado, setComentarioEnviado] = useState(false)

  // Calificación
  const yaCalifique = () => localStorage.getItem(`calificado_${id}`) === 'true'
  const [miCalificacion, setMiCalificacion] = useState(() => {
    const saved = localStorage.getItem(`calificacion_${id}`)
    return saved ? parseInt(saved) : 0
  })
  const [calificando, setCalificando] = useState(false)

  useEffect(() => {
    fetchAll()
  }, [id])

  async function fetchAll() {
    const [
      { data: rep,   error: repErr },
      { data: hist },
      { data: coms },
      { data: cals },
    ] = await Promise.all([
      supabase.from('reportes').select('*').eq('id', id).single(),
      supabase.from('historial_reportes').select('*').eq('reporte_id', id).order('created_at', { ascending: true }),
      supabase.from('comentarios_reportes').select('*').eq('reporte_id', id).order('created_at', { ascending: true }),
      supabase.from('calificaciones_reportes').select('estrellas').eq('reporte_id', id),
    ])

    if (repErr) { setError(repErr.message); setLoading(false); return }

    setReporte(rep)
    setHistorial(hist || [])
    setComentarios(coms || [])

    if (cals && cals.length > 0) {
      const suma = cals.reduce((a, c) => a + c.estrellas, 0)
      setCalificaciones({ promedio: suma / cals.length, total: cals.length })
    }
    setLoading(false)
  }

  async function enviarComentario(e) {
    e.preventDefault()
    if (!nuevoTexto.trim()) return
    setEnviandoComentario(true)
    const { data, error } = await supabase
      .from('comentarios_reportes')
      .insert([{ reporte_id: id, nombre: nuevoNombre.trim() || null, texto: nuevoTexto.trim() }])
      .select()
      .single()
    if (!error && data) {
      setComentarios(c => [...c, data])
      setNuevoNombre('')
      setNuevoTexto('')
      setComentarioEnviado(true)
      setTimeout(() => setComentarioEnviado(false), 3000)
    }
    setEnviandoComentario(false)
  }

  async function calificar(estrellas) {
    if (yaCalifique()) return
    setCalificando(true)
    const { error } = await supabase
      .from('calificaciones_reportes')
      .insert([{ reporte_id: id, estrellas }])
    if (!error) {
      setMiCalificacion(estrellas)
      localStorage.setItem(`calificado_${id}`, 'true')
      localStorage.setItem(`calificacion_${id}`, String(estrellas))
      // Actualizar promedio local
      setCalificaciones(prev => {
        const nuevoTotal = prev.total + 1
        const nuevasSuma = prev.promedio * prev.total + estrellas
        return { promedio: nuevasSuma / nuevoTotal, total: nuevoTotal }
      })
    }
    setCalificando(false)
  }

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (error || !reporte) return (
    <div className="px-4 pt-8 text-center text-gray-500 dark:text-gray-400">
      <p className="text-4xl mb-3">😕</p>
      <p>Reporte no encontrado.</p>
      <Link to="/" className="text-brand-600 text-sm mt-3 inline-block">← Volver al inicio</Link>
    </div>
  )

  const fecha = new Date(reporte.created_at).toLocaleDateString('es-MX', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  })

  const inputCls = "w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-400"

  return (
    <div className="px-4 pt-4 pb-8 space-y-4">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
        ← Todos los reportes
      </Link>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {reporte.foto_url && (
          <img src={reporte.foto_url} alt="Foto del problema" className="w-full h-52 object-cover" />
        )}
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">
                {getCatEmoji(reporte.categoria)} {getCatLabel(reporte.categoria)}
              </p>
              <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">{reporte.titulo}</h1>
            </div>
            <StatusBadge estatus={reporte.estatus} />
          </div>
          {reporte.descripcion && (
            <p className="text-sm text-gray-600 dark:text-gray-300">{reporte.descripcion}</p>
          )}
          <div className="border-t border-gray-100 dark:border-gray-700 pt-3 space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
            <p>📅 Reportado: <span className="capitalize">{fecha}</span></p>
            {reporte.direccion && <p>📍 {reporte.direccion}</p>}
            {reporte.nombre_vecino && <p>👤 {reporte.nombre_vecino}</p>}
          </div>
        </div>
      </div>

      {/* Calificación */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
        <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">⭐ Calificación vecinal</h2>
        <div className="flex items-center gap-3 mb-4">
          <StarRating value={Math.round(calificaciones.promedio)} readonly size="md" />
          <div>
            <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">
              {calificaciones.promedio > 0 ? calificaciones.promedio.toFixed(1) : '—'}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">
              ({calificaciones.total} {calificaciones.total === 1 ? 'voto' : 'votos'})
            </span>
          </div>
        </div>

        {yaCalifique() ? (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Tu calificación:</p>
            <StarRating value={miCalificacion} readonly size="md" />
          </div>
        ) : (
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">¿Cómo calificarías la atención a este reporte?</p>
            <StarRating
              value={miCalificacion}
              onChange={calificar}
              readonly={calificando}
              size="lg"
            />
            {calificando && <p className="text-xs text-gray-400 mt-1">Guardando...</p>}
          </div>
        )}
      </div>

      {/* Mapa */}
      {reporte.lat && reporte.lng && (
        <div>
          <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">📍 Ubicación</h2>
          <div className="h-52 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600">
            <MapContainer center={[reporte.lat, reporte.lng]} zoom={16} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[reporte.lat, reporte.lng]} />
            </MapContainer>
          </div>
        </div>
      )}

      {/* Historial de avance */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
        <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4">📋 Historial de avance</h2>

        <div className="flex gap-3 mb-3">
          <div className="flex flex-col items-center">
            <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold">✓</div>
            {historial.length > 0 && <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-600 mt-1" />}
          </div>
          <div className="pb-3 flex-1">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Reporte registrado</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              {new Date(reporte.created_at).toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}
            </p>
          </div>
        </div>

        {historial.map((h, i) => {
          const info = ESTATUS[h.estatus_nuevo] || {}
          return (
            <div key={h.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold ${info.dot || 'bg-gray-400'}`}>
                  {i + 2}
                </div>
                {i < historial.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-600 mt-1" />}
              </div>
              <div className="pb-4 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{info.label || h.estatus_nuevo}</p>
                  <StatusBadge estatus={h.estatus_nuevo} />
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">
                  {new Date(h.created_at).toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}
                </p>
                {h.nota && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-2 mb-2">
                    <p className="text-xs text-blue-800 dark:text-blue-300">{h.nota}</p>
                  </div>
                )}
                {h.foto_url && (
                  <img src={h.foto_url} alt="Foto de avance" className="w-full h-36 object-cover rounded-lg border border-gray-200 dark:border-gray-600" />
                )}
              </div>
            </div>
          )
        })}

        {historial.length === 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-500 pl-10">Sin actualizaciones aún.</p>
        )}
      </div>

      {/* Comentarios */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400">
            💬 Comentarios ({comentarios.length})
          </h2>
        </div>

        {/* Lista de comentarios */}
        {comentarios.length > 0 && (
          <div className="space-y-3">
            {comentarios.map(c => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-sm flex-shrink-0">
                  {(c.nombre?.[0] || '?').toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                      {c.nombre || 'Vecino anónimo'}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {new Date(c.created_at).toLocaleDateString('es-MX', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{c.texto}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {comentarios.length === 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-500">Sé el primero en comentar.</p>
        )}

        {/* Formulario nuevo comentario */}
        <form onSubmit={enviarComentario} className="space-y-3 border-t border-gray-100 dark:border-gray-700 pt-4">
          <input
            value={nuevoNombre}
            onChange={e => setNuevoNombre(e.target.value)}
            placeholder="Tu nombre (opcional)"
            maxLength={60}
            className={inputCls}
          />
          <textarea
            value={nuevoTexto}
            onChange={e => setNuevoTexto(e.target.value)}
            placeholder="Escribe tu comentario..."
            rows={3}
            maxLength={500}
            required
            className={`${inputCls} resize-none`}
          />
          {comentarioEnviado && (
            <p className="text-xs text-green-600 dark:text-green-400 font-medium">✅ Comentario enviado</p>
          )}
          <button
            type="submit"
            disabled={enviandoComentario || !nuevoTexto.trim()}
            className="w-full bg-brand-600 text-white font-semibold py-2.5 rounded-xl hover:bg-brand-700 transition disabled:opacity-50 text-sm"
          >
            {enviandoComentario ? 'Enviando...' : 'Publicar comentario'}
          </button>
        </form>
      </div>
    </div>
  )
}
