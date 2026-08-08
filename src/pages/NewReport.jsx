import { useState, lazy, Suspense, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, CATEGORIAS } from '../lib/supabase'

const MapPicker = lazy(() => import('../components/MapPicker'))

const CAMPOS_INICIAL = {
  titulo: '', categoria: '', descripcion: '',
  direccion: '', nombre_vecino: '', tel_vecino: ''
}

async function geocodificar(direccion) {
  const q = encodeURIComponent(`${direccion}, García, Nuevo León, México`)
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`,
    { headers: { 'Accept-Language': 'es' } }
  )
  const data = await res.json()
  if (data.length > 0) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  return null
}

export default function NewReport() {
  const navigate = useNavigate()
  const [form, setForm] = useState(CAMPOS_INICIAL)
  const [foto, setFoto] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(null)
  const [posicion, setPosicion] = useState(null)
  const [usarGPS, setUsarGPS] = useState(false)
  const [geocodingState, setGeocodingState] = useState('idle') // idle | buscando | encontrado | no_encontrado
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [paso, setPaso] = useState(1)
  const geocodeTimer = useRef(null)

  // Geocodificar cuando cambia la dirección (debounce 800ms)
  useEffect(() => {
    const dir = form.direccion.trim()
    if (dir.length < 5) { setGeocodingState('idle'); return }

    clearTimeout(geocodeTimer.current)
    setGeocodingState('buscando')
    geocodeTimer.current = setTimeout(async () => {
      const result = await geocodificar(dir)
      if (result) {
        setPosicion(result)
        setGeocodingState('encontrado')
      } else {
        setGeocodingState('no_encontrado')
      }
    }, 800)

    return () => clearTimeout(geocodeTimer.current)
  }, [form.direccion])

  function handleInput(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function handleFoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setFoto(file)
    setFotoPreview(URL.createObjectURL(file))
  }

  function handleGPS() {
    setUsarGPS(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setPosicion({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setUsarGPS(false)
        setGeocodingState('encontrado')
      },
      () => { setError('No se pudo obtener tu ubicación. Usa el mapa.'); setUsarGPS(false) }
    )
  }

  async function handleSubmit() {
    if (!form.titulo || !form.categoria) {
      setError('El título y la categoría son obligatorios.')
      setPaso(1); return
    }
    setSubmitting(true); setError(null)

    let foto_url = null
    if (foto) {
      const ext = foto.name.split('.').pop()
      const fileName = `${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('reportes-fotos')
        .upload(fileName, foto, { contentType: foto.type })
      if (uploadError) {
        setError('Error al subir la foto: ' + uploadError.message)
        setSubmitting(false); return
      }
      const { data: urlData } = supabase.storage.from('reportes-fotos').getPublicUrl(fileName)
      foto_url = urlData.publicUrl
    }

    const { data, error: insertError } = await supabase
      .from('reportes')
      .insert([{ ...form, foto_url, lat: posicion?.lat || null, lng: posicion?.lng || null }])
      .select().single()

    if (insertError) {
      setError('Error al guardar: ' + insertError.message)
      setSubmitting(false); return
    }
    navigate(`/reporte/${data.id}`)
  }

  const pasoValido = () => paso === 1 ? form.titulo.trim() && form.categoria : true

  const inputCls = "w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-400"

  const geocodeHint = {
    idle:          null,
    buscando:      <span className="text-xs text-gray-400 animate-pulse">🔍 Buscando ubicación...</span>,
    encontrado:    <span className="text-xs text-green-600 dark:text-green-400">✅ Ubicación encontrada en el mapa</span>,
    no_encontrado: <span className="text-xs text-yellow-600 dark:text-yellow-400">⚠️ No encontrada — marca el punto manualmente en el mapa</span>,
  }

  return (
    <div className="px-4 pt-4 pb-8">
      <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-1">Nuevo reporte</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Completa los datos del problema que encontraste.</p>

      {/* Indicador de pasos */}
      <div className="flex items-center gap-1 mb-6">
        {[1,2,3].map(n => (
          <div key={n} className="flex items-center gap-1 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
              paso === n ? 'bg-brand-600 text-white' :
              paso > n  ? 'bg-brand-100 dark:bg-brand-900/40 text-brand-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
            }`}>
              {paso > n ? '✓' : n}
            </div>
            {n < 3 && <div className={`h-1 flex-1 rounded ${paso > n ? 'bg-brand-300' : 'bg-gray-100 dark:bg-gray-700'}`} />}
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 text-sm rounded-xl p-3 mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Paso 1: Info básica */}
        {paso === 1 && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Categoría <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIAS.map(c => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setForm(f => ({ ...f, categoria: c.id }))}
                    className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition ${
                      form.categoria === c.id
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300'
                        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-xl">{c.emoji}</span>
                    <span className="text-left leading-tight">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Título breve <span className="text-red-500">*</span>
              </label>
              <input
                name="titulo"
                value={form.titulo}
                onChange={handleInput}
                placeholder="Ej. Bache en Av. Juárez frente al OXXO"
                maxLength={120}
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleInput}
                rows={3}
                placeholder="Describe el problema con más detalle..."
                className={`${inputCls} resize-none`}
              />
            </div>
          </>
        )}

        {/* Paso 2: Ubicación */}
        {paso === 2 && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Dirección
              </label>
              <input
                name="direccion"
                value={form.direccion}
                onChange={handleInput}
                placeholder="Ej. Calle Hidalgo #45, Col. Centro"
                className={inputCls}
              />
              {geocodeHint[geocodingState] && (
                <p className="mt-1.5">{geocodeHint[geocodingState]}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Ubicación en mapa</label>
                <button
                  type="button"
                  onClick={handleGPS}
                  disabled={usarGPS}
                  className="text-xs text-brand-600 dark:text-brand-400 font-medium hover:underline disabled:opacity-50"
                >
                  {usarGPS ? 'Obteniendo...' : '📍 Usar mi ubicación'}
                </button>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">
                El pin se coloca automáticamente al escribir la dirección. También puedes tocarlo manualmente.
              </p>
              <Suspense fallback={<div className="h-56 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse" />}>
                <MapPicker
                  position={posicion ? [posicion.lat, posicion.lng] : null}
                  onSelect={ll => { setPosicion({ lat: ll.lat, lng: ll.lng }); setGeocodingState('encontrado') }}
                />
              </Suspense>
              {posicion && (
                <p className="text-xs text-green-600 dark:text-green-400 mt-1.5">
                  ✅ {posicion.lat.toFixed(5)}, {posicion.lng.toFixed(5)}
                </p>
              )}
            </div>
          </>
        )}

        {/* Paso 3: Foto y contacto */}
        {paso === 3 && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Foto del problema</label>
              {fotoPreview ? (
                <div className="relative">
                  <img src={fotoPreview} alt="Preview" className="w-full h-48 object-cover rounded-xl border border-gray-200 dark:border-gray-600" />
                  <button
                    type="button"
                    onClick={() => { setFoto(null); setFotoPreview(null) }}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm"
                  >✕</button>
                </div>
              ) : (
                <label className="block w-full h-40 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-xl cursor-pointer hover:border-brand-400 transition">
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 gap-2">
                    <span className="text-4xl">📷</span>
                    <span className="text-sm">Toca para agregar foto</span>
                  </div>
                  <input type="file" accept="image/*" capture="environment" onChange={handleFoto} className="hidden" />
                </label>
              )}
            </div>

            <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Datos de contacto (opcional)</p>
              <div className="space-y-3">
                <input name="nombre_vecino" value={form.nombre_vecino} onChange={handleInput} placeholder="Tu nombre" className={inputCls} />
                <input name="tel_vecino" value={form.tel_vecino} onChange={handleInput} placeholder="Teléfono (para seguimiento)" type="tel" className={inputCls} />
              </div>
            </div>
          </>
        )}

        {/* Navegación */}
        <div className="flex gap-3 pt-2">
          {paso > 1 && (
            <button type="button" onClick={() => setPaso(p => p - 1)}
              className="flex-1 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-semibold py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition">
              ← Atrás
            </button>
          )}
          {paso < 3 ? (
            <button type="button"
              onClick={() => { if (pasoValido()) { setError(null); setPaso(p => p + 1) } else setError('Completa los campos obligatorios.') }}
              className="flex-1 bg-brand-600 text-white font-semibold py-3 rounded-xl hover:bg-brand-700 transition">
              Siguiente →
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={submitting}
              className="flex-1 bg-brand-600 text-white font-semibold py-3 rounded-xl hover:bg-brand-700 transition disabled:opacity-60">
              {submitting ? 'Enviando...' : '✅ Enviar reporte'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
