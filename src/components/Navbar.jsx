import { Link, useLocation } from 'react-router-dom'

export default function Navbar({ dark, toggleDark }) {
  const { pathname } = useLocation()

  return (
    <header className="bg-brand-600 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🏛️</span>
          <div>
            <p className="font-bold leading-tight text-sm">García Reporta</p>
            <p className="text-xs text-brand-200">Municipio de García, N.L.</p>
          </div>
        </Link>
        <nav className="flex items-center gap-2">
          {pathname !== '/nuevo' && (
            <Link
              to="/nuevo"
              className="bg-white text-brand-700 font-semibold text-sm px-3 py-1.5 rounded-full hover:bg-brand-50 transition"
            >
              + Reportar
            </Link>
          )}
          <Link
            to="/historial"
            className="text-brand-200 hover:text-white text-sm px-2 py-1.5 transition"
          >
            Historial
          </Link>
          <Link
            to="/admin"
            className="text-brand-200 hover:text-white text-sm px-2 py-1.5 transition"
          >
            Admin
          </Link>
          <button
            onClick={toggleDark}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-brand-700 transition text-base"
            title={dark ? 'Modo claro' : 'Modo oscuro'}
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </nav>
      </div>
    </header>
  )
}
