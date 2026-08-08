import { Link, useLocation } from 'react-router-dom'

export default function Navbar({ dark, toggleDark }) {
  const { pathname } = useLocation()

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm sticky top-0 z-50">
      <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
        <Link to="/" className="shrink-0">
          <img
            src="/logo.png"
            alt="García de la Gente"
            className="h-7 sm:h-9 object-contain"
          />
        </Link>
        <nav className="flex items-center gap-1 shrink-0">
          {pathname !== '/nuevo' && (
            <Link
              to="/nuevo"
              className="bg-brand-600 text-white font-semibold text-xs sm:text-sm px-2.5 sm:px-3 py-1.5 rounded-full hover:bg-brand-700 transition whitespace-nowrap"
            >
              <span className="sm:hidden">＋</span>
              <span className="hidden sm:inline">+ Reportar</span>
            </Link>
          )}
          <Link
            to="/historial"
            className="text-gray-600 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-gray-100 dark:hover:bg-gray-800 text-sm px-2 sm:px-3 py-1.5 rounded-lg transition whitespace-nowrap"
          >
            <span className="sm:hidden">📋</span>
            <span className="hidden sm:inline">Historial</span>
          </Link>
          <Link
            to="/admin"
            className="text-gray-600 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-gray-100 dark:hover:bg-gray-800 text-sm px-2 sm:px-3 py-1.5 rounded-lg transition"
          >
            <span className="sm:hidden">⚙️</span>
            <span className="hidden sm:inline">Admin</span>
          </Link>
          <button
            onClick={toggleDark}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition text-base"
            title={dark ? 'Modo claro' : 'Modo oscuro'}
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </nav>
      </div>
    </header>
  )
}
