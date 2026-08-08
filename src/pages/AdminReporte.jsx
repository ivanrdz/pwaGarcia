import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, getCatEmoji, getCatLabel, ESTATUS } from '../lib/supabase'
import StatusBadge from '../components/StatusBadge'
import ImageViewer, { ImageThumb } from '../components/ImageViewer'

export default function AdminReporte() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [reporte, setReporte] = useState(null)
  const [historial, setHistorial] = useState([])
  const [comentarios, setComentarios] = useState([])
  const [loading, setLoading] = useState(true)

  // Gestión de ticket
  const [nuevoEstatus, setNuevoEstatus] = useState('')
  const [nota, setNota] = useState('')
  const [fotoAvance, setFotoAvance] = useState(null)
  const [fotoAvancePreview, setFotoAvancePreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  // Lightbox
  const [viewer, setViewer] = useState(null) // { src, alt }

  // Verificar sesión admin
  useEffect(() => {
    if (sessionStorage.getItem('admin_auth') !== 'true') {
      navigate('/admin')
    }
  }, [])

  useEffect(() => {
    const handler = (e) => setViewer(e.detail)
    window.addEventListener('open-image-viewer', handler)
    return () => window.removeEventListener('open-image-viewer', handler)
  }, [])

  useEffect(() => {
    fetchAll()
  }, [id])

  async function fetchAll() {
    const [{ data: rep, error }, { data: hist }, { data: coms }] = await Promise.all([
      supabase.from('reportes').select('*').eq('id', id).single(),
      supabase.from('historial_reportes').select('*').eq('reporte_id', id).order('created_at', { ascending: true }),
      supabase.from('comentarios_reportes').select('*').eq('reporte_id', id).order('created_at', { ascending: true }),
    ])
    if (error) { navigate('/admin'); return }
    setReporte(rep)
    setNuevoEstatus(rep.estatus)
    setNota(rep.notas_admin || '')
    setHistorial(hist || [])
    setComentarios(coms || [])
    setLoading(false)
  }

  async function guardar() {
    setSaving(true); setSaveMsg('')

    let foto_url = null
    if (fotoAvance) {
      const ext = fotoAvance.name.split('.').pop()
      const fileName = `avance-${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('reportes-fotos')
        .upload(fileName, fotoAvance, { contentType: fotoAvance.type })
      if (!upErr) {
        const { data: u } = supabase.storage.from('reportes-fotos').getPublicUrl(fileName)
        foto_url = u.publicUrl
      }
    }

    const estatusAnterior = reporte.estatus
    const { error } = await supabase
      .from('reportes')
      .update({ estatus: nuevoEstatus, notas_admin: nota })
      .eq('id', id)

    if (error) { setSaveMsg('❌ ' + error.message); setSaving(false); return }

    // Registrar en historial solo si cambió algo relevante
    if (nuevoEstatus !== estatusAnterior || nota || foto_url) {
      const { data: entrada } = await supabase
        .from('historial_reportes')
        .insert([{ reporte_id: id, estatus_anterior: estatusAnterior, estatus_nuevo: nuevoEstatus, nota: nota || null, foto_url }])
        .select().single()
      if (entrada) setHistorial(h => [...h, entrada])
    }

    setReporte(r => ({ ...r, estatus: nuevoEstatus, notas_admin: nota }))
    setFotoAvance(null); setFotoAvancePreview(null)
    setSaveMsg('✅ Cambios guardados')
    setTimeout(() => setSaveMsg(''), 3000)
    setSaving(false)
  }

  const inputCls = "w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-400"

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  // Todas las imágenes del reporte (inicial + avances)
  const todasLasFotos = [
    ...(reporte.foto_url ? [{ src: reporte.foto_url, label: 'Foto inicial' }] : []),
    ...historial.filter(h => h.foto_url).map(h => ({
      src: h.foto_url,
      label: `Avance — ${ESTATUS[h.estatus_nuevo]?.label || h.estatus_nuevo}`,
    })),
  ]

  return (
    <div className="px-4 pt-4 pb-10 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin')}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 flex items-center gap-1"
        >
          ← Admin
        </button>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono truncate">{id.slice(0,8)}…</span>
      </div>

      {/* Info del reporte */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-gray-400 dark:text-gray-500">{getCatEmoji(reporte.categoria)} {getCatLabel(reporte.categoria)}</p>
            <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100 mt-0.5">{reporte.titulo}</h1>
          </div>
          <StatusBadge estatus={reporte.estatus} />
        </div>

        {reporte.descripcion && (
          <p className="text-sm text-gray-600 dark:text-gray-300">{reporte.descripcion}</p>
        )}

        <div className="border-t border-gray-100 dark:border-gray-700 pt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-gray-500 dark:text-gray-400">
          <p>📅 {new Date(reporte.created_at).toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</p>
          {reporte.direccion && <p>📍 {reporte.direccion}</p>}
          {reporte.nombre_vecino && <p>👤 {reporte.nombre_vecino}</p>}
          {reporte.tel_vecino && <p>📞 {reporte.tel_vecino}</p>}
          {reporte.lat && <p>🗺️ {reporte.lat.toFixed(5)}, {reporte.lng.toFixed(5)}</p>}
        </div>
      </div>

      {/* Galería de imágenes */}
      {todasLasFotos.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
          <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
            🖼️ Imágenes ({todasLasFotos.length})
          </h2>
          <div className={`grid gap-2 ${todasLasFotos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {todasLasFotos.map((f, i) => (
              <div key={i}>
                <ImageThumb src={f.src} alt={f.label} className="h-40" />
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 text-center">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gestión del ticket */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 space-y-4">
        <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400">⚙️ Gestionar ticket</h2>

        {/* Estatus */}
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Cambiar estatus</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(ESTATUS).map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => setNuevoEstatus(k)}
                className={`text-sm py-2.5 px-3 rounded-xl border font-medium transition ${
                  nuevoEstatus === k
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300'
                    : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* Nota */}
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Nota / Respuesta al vecino</p>
          <textarea
            value={nota}
            onChange={e => setNota(e.target.value)}
            rows={3}
            placeholder="Esta nota será visible para el vecino al consultar su reporte..."
            className={`${inputCls} resize-none`}
          />
        </div>

        {/* Foto de avance */}
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Foto de avance (opcional)</p>
          {fotoAvancePreview ? (
            <div className="relative">
              <img src={fotoAvancePreview} alt="Avance" className="w-full h-44 object-cover rounded-xl border border-gray-200 dark:border-gray-600" />
              <button
                type="button"
                onClick={() => { setFotoAvance(null); setFotoAvancePreview(null) }}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm"
              >✕</button>
            </div>
          ) : (
            <label className="block w-full h-28 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer hover:border-brand-400 transition">
              <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 gap-1">
                <span className="text-2xl">📷</span>
                <span className="text-xs">Agregar foto del avance</span>
              </div>
              <input
                type="file" accept="image/*" capture="environment"
                onChange={e => {
                  const f = e.target.files?.[0]
                  if (f) { setFotoAvance(f); setFotoAvancePreview(URL.createObjectURL(f)) }
                }}
                className="hidden"
              />
            </label>
          )}
        </div>

        {saveMsg && <p className="text-sm font-medium text-center">{saveMsg}</p>}

        <button
          onClick={guardar}
          disabled={saving}
          className="w-full bg-brand-600 text-white font-semibold py-3 rounded-xl hover:bg-brand-700 transition disabled:opacity-60"
        >
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>

      {/* Historial de avance */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
        <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4">📋 Historial de cambios</h2>

        {/* Evento inicial */}
        <div className="flex gap-3 mb-3">
          <div className="flex flex-col items-center">
            <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">1</div>
            {historial.length > 0 && <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-600 mt-1" />}
          </div>
          <div className="pb-3 flex-1">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Reporte creado</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              {new Date(reporte.created_at).toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}
            </p>
          </div>
        </div>

        {historial.map((h, i) => {
          const info = ESTATUS[h.estatus_nuevo] || {}
          return (
            <div key={h.id} className="flex gap-3">
              <div className="flex flex-col items-center flex-shrink-0">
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
                  <ImageThumb src={h.foto_url} alt="Foto de avance" className="h-36 w-full" />
                )}
              </div>
            </div>
          )
        })}

        {historial.length === 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-500 pl-10">Sin cambios registrados aún.</p>
        )}
      </div>

      {/* Comentarios de vecinos (lectura) */}
      {comentarios.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
          <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">
            💬 Comentarios de vecinos ({comentarios.length})
          </h2>
          <div className="space-y-3">
            {comentarios.map(c => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-sm flex-shrink-0">
                  {(c.nombre?.[0] || '?').toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">{c.nombre || 'Anónimo'}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {new Date(c.created_at).toLocaleDateString('es-MX', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{c.texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {viewer && <ImageViewer src={viewer.src} alt={viewer.alt} onClose={() => setViewer(null)} />}
    </div>
  )
}
