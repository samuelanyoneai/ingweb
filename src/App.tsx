import { Routes, Route } from 'react-router-dom'

// --- Páginas Públicas ---
import LoginPage from './pages/LoginPage'

// --- Páginas Privadas (dentro del Layout) ---
import AppLayout from './layouts/AppLayout'
import RequireAuth from './components/RequireAuth'
import DashboardPage from './pages/DashboardPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ProfilesPage from './pages/ProfilesPage'
import NotificationsPage from './pages/NotificationsPage'
import SettingsPage from './pages/SettingsPage'
import CalendarPage from './pages/CalendarPage'
import TasksPage from './pages/TasksPage'
import PermissionsPage from './pages/PermissionsPage'
import AttendancePage from './pages/AttendancePage'
import SuperAdminDashboard from './pages/SuperAdminDashboard'

function App() {
  return (
    <Routes>
      
      {/* === RUTA PÚBLICA === */}
      {/* Esta ruta NO tiene el Sidebar ni el TopBar */}
      <Route path="/login" element={<LoginPage />} />


      {/* === RUTAS PRIVADAS === */}
      {/* Todas estas rutas están "envueltas" por el AppLayout */}
  <Route path="/" element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="superadmin" element={<SuperAdminDashboard />} />
        <Route path="personal" element={<ProfilesPage />} />
        <Route path="reportes" element={<AnalyticsPage />} />
        <Route path="calendario" element={<CalendarPage />} />
        <Route path="tareas" element={<TasksPage />} />
        <Route path="asistencia" element={<AttendancePage />} />
        <Route path="permisos" element={<PermissionsPage />} />
        <Route path="notificaciones" element={<NotificationsPage />} />
        <Route path="configuracion" element={<SettingsPage />} />
      </Route>

      {/* (Opcional) Podríamos añadir un 'catch-all' para redirigir a /login
          si no se encuentra la ruta, pero por ahora esto es suficiente.
      */}
      
    </Routes>
  )
}

export default App