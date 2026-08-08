import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import { getCatEmoji, ESTATUS } from '../lib/supabase'
import StatusBadge from './StatusBadge'

const GARCIA_CENTER = [25.7914, -100.6015]

const STATUS_COLORS = {
  pendiente:  '#ca8a04',
  en_proceso: '#2563eb',
  resuelto:   '#B5261E',
  rechazado:  '#9ca3af',
}

function statusIcon(estatus) {
  const color = STATUS_COLORS[estatus] || '#9ca3af'
  return L.divIcon({
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -12],
  })
}

export default function MapView({ reportes, className = 'h-64' }) {
  const withLocation = reportes.filter(r => r.lat && r.lng)

  return (
    <div className={`relative w-full rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600 ${className}`}>
      <MapContainer center={GARCIA_CENTER} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {withLocation.map(r => (
          <Marker key={r.id} position={[r.lat, r.lng]} icon={statusIcon(r.estatus)}>
            <Popup>
              <div className="text-sm min-w-[160px]">
                <p className="font-semibold text-gray-800 mb-1 leading-tight">
                  {getCatEmoji(r.categoria)} {r.titulo}
                </p>
                <div className="mb-2">
                  <StatusBadge estatus={r.estatus} />
                </div>
                {r.direccion && <p className="text-xs text-gray-500 mb-2">📍 {r.direccion}</p>}
                <Link
                  to={`/reporte/${r.id}`}
                  className="block text-center text-xs font-semibold text-white rounded-lg py-1.5 px-3"
                  style={{ backgroundColor: '#B5261E' }}
                >
                  Ver reporte →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Leyenda */}
      <div className="absolute bottom-3 left-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl p-2 shadow text-xs space-y-1 z-[400]">
        {Object.entries(STATUS_COLORS).map(([k, color]) => (
          <div key={k} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full flex-shrink-0 border border-white shadow-sm" style={{ backgroundColor: color }} />
            <span className="text-gray-600 dark:text-gray-300">{ESTATUS[k]?.label}</span>
          </div>
        ))}
      </div>

      {/* Contador */}
      <div className="absolute top-3 right-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-3 py-1 shadow text-xs font-medium text-gray-700 dark:text-gray-200 z-[400]">
        📍 {withLocation.length} en mapa
      </div>
    </div>
  )
}
