import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useDarkMode } from './hooks/useDarkMode'
import Home from './pages/Home'
import NewReport from './pages/NewReport'
import ReportDetail from './pages/ReportDetail'
import Admin from './pages/Admin'
import AdminReporte from './pages/AdminReporte'
import Historial from './pages/Historial'
import Navbar from './components/Navbar'

export default function App() {
  const [dark, toggleDark] = useDarkMode()

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col transition-colors">
        <Navbar dark={dark} toggleDark={toggleDark} />
        <main className="flex-1 max-w-2xl w-full mx-auto pb-6">
          <Routes>
            <Route path="/"              element={<Home />} />
            <Route path="/nuevo"         element={<NewReport />} />
            <Route path="/reporte/:id"   element={<ReportDetail />} />
            <Route path="/historial"     element={<Historial />} />
            <Route path="/admin"                element={<Admin />} />
            <Route path="/admin/reporte/:id"   element={<AdminReporte />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
