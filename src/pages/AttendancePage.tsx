import { useState, useEffect } from 'react'
import { useAppStore } from '../store/appStore'
import useAttendanceStore from '../store/attendanceStore'
import { Clock, CheckCircle, XCircle, MapPin, Calendar, TrendingUp } from 'lucide-react'

const AttendancePage = () => {
  const { user } = useAppStore()
  const {
    todayAttendance,
    attendances,
    stats,
    loading,
    error,
    checkIn,
    checkOut,
    loadTodayAttendance,
    loadEmployeeAttendances,
    loadAllAttendances,
    loadStats,
    clearError,
  } = useAttendanceStore()

  const [note, setNote] = useState<string>('')

  const isEmployee = user?.role === 'Empleado'
  const isAdmin = user?.role === 'SuperAdmin' || user?.role === 'AdminRRHH' || user?.role === 'Manager'

  useEffect(() => {
    if (user?.employeeId && user?.companyId) {
      loadTodayAttendance(user.employeeId, user.companyId)
      loadStats(user.companyId, user.employeeId)
      
      if (isEmployee) {
        loadEmployeeAttendances(user.employeeId, user.companyId)
      } else if (isAdmin) {
        loadAllAttendances(user.companyId)
        loadStats(user.companyId) // Stats generales
      }
    }
  }, [user])

  const handleCheckIn = async () => {
    if (!user?.employeeId || !user?.id || !user?.companyId) return
    try {
      await checkIn(user.employeeId, user.id, user.companyId, note || undefined)
      setNote('')
    } catch (err) {
      console.error('Error al registrar entrada:', err)
    }
  }

  const handleCheckOut = async () => {
    if (!user?.employeeId || !user?.id || !user?.companyId) return
    try {
      await checkOut(user.employeeId, user.id, user.companyId)
    } catch (err) {
      console.error('Error al registrar salida:', err)
    }
  }

  const formatTime = (timestamp: string | null | undefined) => {
    if (!timestamp) return '--:--'
    const time = new Date(timestamp).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
    return time
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const getStatusBadge = (pair: any) => {
    if (pair.checkIn && pair.checkOut) {
      // Usar el flag isLate que ya fue calculado basándose en el turno del empleado
      if (pair.isLate) {
        return (
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
            Tarde
          </span>
        )
      }
      
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          A tiempo
        </span>
      )
    } else if (pair.checkIn) {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
          En curso
        </span>
      )
    } else {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
          Sin registro
        </span>
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Control de Asistencia</h1>
        <p className="text-gray-600 mt-2">Registra tu entrada y salida diaria</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-600 hover:text-red-800">
            <XCircle size={20} />
          </button>
        </div>
      )}

      {/* Check In/Out Card - Solo para empleados */}
      {isEmployee && (
        <div className="bg-gradient-to-br from-primary-500 to-primary-700 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">
                {todayAttendance?.checkIn && !todayAttendance?.checkOut
                  ? '¡En trabajo!'
                  : todayAttendance?.checkOut
                  ? 'Jornada completada'
                  : '¡Bienvenido!'}
              </h2>
              <p className="text-primary-100 mt-1">
                {new Date().toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <Clock size={48} className="text-primary-100" />
          </div>

          {/* Mostrar horario asignado */}
          {todayAttendance?.shift && (
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 mb-4 border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-primary-100 uppercase font-semibold">Tu Horario Asignado</p>
                  <p className="text-sm font-medium mt-1">{todayAttendance.shift.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">
                    {todayAttendance.shift.start_time.substring(0, 5)} - {todayAttendance.shift.end_time.substring(0, 5)}
                  </p>
                  <p className="text-xs text-primary-100">
                    {todayAttendance.expectedHours?.toFixed(0)} horas de trabajo
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <p className="text-sm text-primary-100 mb-1">Entrada</p>
              <p className="text-3xl font-bold">
                {formatTime(todayAttendance?.checkIn?.timestamp)}
              </p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <p className="text-sm text-primary-100 mb-1">Salida</p>
              <p className="text-3xl font-bold">
                {formatTime(todayAttendance?.checkOut?.timestamp)}
              </p>
            </div>
          </div>

          {!todayAttendance?.checkIn && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-primary-100 mb-2">
                  Nota (opcional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ej: Trabajo remoto, cita médica..."
                  className="w-full px-4 py-2 rounded-lg text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
              </div>
              <button
                onClick={handleCheckIn}
                disabled={loading}
                className="w-full bg-white text-primary-600 font-semibold py-3 px-6 rounded-lg hover:bg-primary-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CheckCircle size={20} />
                {loading ? 'Registrando...' : 'Registrar Entrada'}
              </button>
            </div>
          )}

          {todayAttendance?.checkIn && !todayAttendance?.checkOut && (
            <button
              onClick={handleCheckOut}
              disabled={loading}
              className="w-full bg-white text-primary-600 font-semibold py-3 px-6 rounded-lg hover:bg-primary-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CheckCircle size={20} />
              {loading ? 'Registrando...' : 'Registrar Salida'}
            </button>
          )}

          {todayAttendance?.checkOut && (
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 flex items-center justify-between">
              <span className="text-sm text-primary-100">Horas trabajadas</span>
              <span className="text-2xl font-bold">
                {todayAttendance?.hoursWorked?.toFixed(2) || '0.00'} hrs
              </span>
            </div>
          )}
        </div>
      )}

      {/* Estadísticas */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp size={20} className="text-gray-400" />
              <span className="text-2xl font-bold text-gray-800">{stats.present}</span>
            </div>
            <p className="text-sm text-gray-600">Presente</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <XCircle size={20} className="text-red-400" />
              <span className="text-2xl font-bold text-gray-800">{stats.absent}</span>
            </div>
            <p className="text-sm text-gray-600">Ausente</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <Clock size={20} className="text-yellow-400" />
              <span className="text-2xl font-bold text-gray-800">{stats.late}</span>
            </div>
            <p className="text-sm text-gray-600">Tarde</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <MapPin size={20} className="text-purple-400" />
              <span className="text-2xl font-bold text-gray-800">{stats.remote}</span>
            </div>
            <p className="text-sm text-gray-600">Remoto</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <Calendar size={20} className="text-blue-400" />
              <span className="text-2xl font-bold text-gray-800">{stats.total}</span>
            </div>
            <p className="text-sm text-gray-600">Total</p>
          </div>
        </div>
      )}

      {/* Historial de Asistencias */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-800">
            {isAdmin ? 'Asistencias del Equipo' : 'Mi Historial de Asistencia'}
          </h3>
        </div>

        {loading && attendances.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Cargando...</div>
        ) : attendances.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No hay registros de asistencia aún
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {isAdmin && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Empleado
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Entrada
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Salida
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Horas
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Turno
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nota
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendances.map((pair) => (
                  <tr key={pair.date} className="hover:bg-gray-50">
                    {isAdmin && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {pair.checkIn?.employee
                              ? `${pair.checkIn.employee.first_name} ${pair.checkIn.employee.last_name}`
                              : 'N/A'}
                          </div>
                          <div className="text-xs text-gray-500">
                            {pair.checkIn?.employee?.job_title || ''}
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(pair.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(pair.checkIn?.timestamp)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(pair.checkOut?.timestamp)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {pair.hoursWorked?.toFixed(2) || '--'} hrs
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(pair)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {pair.shift ? (
                        <div>
                          <div className="font-medium">{pair.shift.name}</div>
                          <div className="text-xs text-gray-500">
                            {pair.shift.start_time.substring(0, 5)} - {pair.shift.end_time.substring(0, 5)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">No asignado</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {pair.checkIn?.note || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AttendancePage

