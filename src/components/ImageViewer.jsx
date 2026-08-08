import { useEffect } from 'react'

export default function ImageViewer({ src, alt = 'Imagen', onClose }) {
  // Cerrar con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[999] bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Botón cerrar */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/30 text-white rounded-full flex items-center justify-center text-xl transition"
      >
        ✕
      </button>

      {/* Imagen */}
      <img
        src={src}
        alt={alt}
        onClick={e => e.stopPropagation()}
        className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
      />
    </div>
  )
}

/** Thumbnail clicable que abre el lightbox */
export function ImageThumb({ src, alt, className = '' }) {
  const openViewer = () => {
    // Dispara un evento global para que AdminReporte lo escuche
    window.dispatchEvent(new CustomEvent('open-image-viewer', { detail: { src, alt } }))
  }
  return (
    <div
      onClick={openViewer}
      className={`relative cursor-zoom-in group overflow-hidden rounded-xl border border-gray-200 dark:border-gray-600 ${className}`}
    >
      <img src={src} alt={alt} className="w-full h-full object-cover transition group-hover:scale-105 duration-200" />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition flex items-center justify-center">
        <span className="text-white text-2xl opacity-0 group-hover:opacity-100 transition drop-shadow">🔍</span>
      </div>
    </div>
  )
}
