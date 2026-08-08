import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'

const GARCIA_CENTER = [25.7914, -100.6015]

// Vuela al pin cuando la posición cambia externamente (GPS o geocodificación)
function FlyTo({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.flyTo(position, 17, { duration: 1.2 })
  }, [position?.[0], position?.[1]])
  return null
}

function LocationMarker({ position, onSelect }) {
  useMapEvents({
    click(e) { onSelect(e.latlng) }
  })
  return position ? <Marker position={position} /> : null
}

export default function MapPicker({ position, onSelect }) {
  const pos = position ? [position[0] ?? position.lat, position[1] ?? position.lng] : null

  return (
    <div className="h-56 w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
      <MapContainer
        center={pos || GARCIA_CENTER}
        zoom={pos ? 16 : 13}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={pos} onSelect={onSelect} />
        <FlyTo position={pos} />
      </MapContainer>
    </div>
  )
}
