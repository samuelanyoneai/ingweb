import { useEffect, useState, useRef } from 'react';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Calendar, Download, TrendingUp, Users, CheckCircle, AlertCircle, Building2, Search } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useDashboardStore } from '../store/dashboardStore';
import { supabase } from '../lib/supabase';

type Department = {
  id: string
  name: string
}

// Registramos los elementos que usará este gráfico
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// --- Opciones Generales ---
const commonOptions = {
  responsive: true,
  plugins: {
    legend: {
      position: 'bottom' as const,
    },
  },
};

const AnalyticsPage = () => {
  const { user } = useAppStore();
  const { 
    analyticsKPIs, 
    performanceTrend, 
    taskStatus, 
    departmentPerformance,
    loadAllAnalyticsData,
    loading 
  } = useDashboardStore();
  
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Estados para filtros de fecha
  const [dateFilterType, setDateFilterType] = useState<'today' | 'range' | 'month' | 'year'>('month');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [showDateFilter, setShowDateFilter] = useState(false);
  
  // Ref para el dropdown de fechas
  const dateFilterRef = useRef<HTMLDivElement>(null);
  
  const isManagerOrAdmin = ['SuperAdmin', 'AdminRRHH', 'Manager'].includes(user?.role || '');

  // Cargar departamentos al montar
  useEffect(() => {
    if (user?.companyId) {
      loadDepartments();
    }
  }, [user?.companyId]);

  // Cerrar dropdown de filtros al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dateFilterRef.current && !dateFilterRef.current.contains(event.target as Node)) {
        setShowDateFilter(false);
      }
    };

    if (showDateFilter) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showDateFilter]);

  // Función para calcular el rango de fechas basado en el filtro seleccionado
  // Esta función está lista para integrarse con el API cuando se necesite filtrado por fechas
  const getDateRange = () => {
    const today = new Date()
    
    switch (dateFilterType) {
      case 'today':
        return {
          start: today.toISOString().split('T')[0],
          end: today.toISOString().split('T')[0]
        }
      
      case 'range':
        if (!startDate || !endDate) {
          // Si no hay fechas seleccionadas, usar el mes actual
          const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
          const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
          return {
            start: firstDay.toISOString().split('T')[0],
            end: lastDay.toISOString().split('T')[0]
          }
        }
        return { start: startDate, end: endDate }
      
      case 'month':
        const [year, month] = selectedMonth.split('-').map(Number)
        const firstDay = new Date(year, month - 1, 1)
        const lastDay = new Date(year, month, 0)
        return {
          start: firstDay.toISOString().split('T')[0],
          end: lastDay.toISOString().split('T')[0]
        }
      
      case 'year':
        const yearNum = parseInt(selectedYear)
        return {
          start: `${yearNum}-01-01`,
          end: `${yearNum}-12-31`
        }
      
      default:
        const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)
        const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0)
        return {
          start: currentMonthStart.toISOString().split('T')[0],
          end: currentMonthEnd.toISOString().split('T')[0]
        }
    }
  }

  // Obtener el rango de fechas actual (para uso futuro en API)
  const currentDateRange = getDateRange()
  console.log('Filtro de fechas:', currentDateRange) // Log para desarrollo

  // Cargar datos al montar el componente o cuando cambia el departamento o filtro de fecha
  useEffect(() => {
    if (user?.companyId) {
      loadAllAnalyticsData(user.companyId, selectedDepartment === 'all' ? undefined : selectedDepartment)
    }
  }, [user?.companyId, selectedDepartment, dateFilterType, startDate, endDate, selectedMonth, selectedYear])

  const loadDepartments = async () => {
    if (!user?.companyId) return;
    
    try {
      // PRIMERO: Obtener departamentos únicos de empleados de esta compañía
      const { data: employees, error: empError } = await supabase
        .from('employees')
        .select('department_id')
        .eq('company_id', user.companyId)
        .eq('status', 'active')
        .not('department_id', 'is', null);
      
      if (empError) throw empError;
      
      // Extraer IDs únicos de departamentos
      const uniqueDeptIds = [...new Set(employees?.map(e => e.department_id).filter(Boolean) || [])];
      
      if (uniqueDeptIds.length === 0) {
        setDepartments([]);
        return;
      }
      
      // AHORA: Obtener info de esos departamentos
      const { data: depts, error: deptError } = await supabase
        .from('departments')
        .select('id, name')
        .in('id', uniqueDeptIds)
        .order('name');
      
      if (deptError) throw deptError;
      setDepartments(depts || []);
    } catch (err) {
      console.error('Error al cargar departamentos:', err);
      setDepartments([]);
    }
  };

  // Filtrar departamentos por búsqueda
  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleGenerateReport = () => {
    if (!analyticsKPIs) return;
    
    // Crear contenido CSV
    const csvContent = [
      ["Reporte de KPIs de Punto Pymes", new Date().toLocaleDateString()],
      [""],
      ["KPI", "Valor", "Tendencia"],
      ["Productividad Global", `${analyticsKPIs.globalProductivity.value}%`, `${analyticsKPIs.globalProductivity.trend}%`],
      ["Empleados Activos", analyticsKPIs.activeEmployees.value, `${analyticsKPIs.activeEmployees.trend}%`],
      ["Tareas Completadas", analyticsKPIs.completedTasks.value, `${analyticsKPIs.completedTasks.trend}%`],
      ["Incidencias Pendientes", analyticsKPIs.pendingIssues.value, `${analyticsKPIs.pendingIssues.trend}%`],
    ].map(e => e.join(",")).join("\n");

    // Descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `reporte_kpis_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col space-y-6 overflow-y-auto pb-10">

      {/* === CABECERO === */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Panel de Analítica y KPIs
          </h1>
          <p className="mt-1 text-gray-600">
            {selectedDepartment !== 'all' ? (
              <span>
                Mostrando datos del departamento: <span className="font-semibold text-blue-600">
                  {departments.find(d => d.id === selectedDepartment)?.name || 'Seleccionado'}
                </span>
                {' • '}
              </span>
            ) : (
              <span>Visión general del rendimiento y métricas clave de la organización. </span>
            )}
            <span className="text-gray-500">
              Periodo: {' '}
              {dateFilterType === 'today' && 'Hoy'}
              {dateFilterType === 'range' && startDate && endDate && `${startDate} a ${endDate}`}
              {dateFilterType === 'month' && selectedMonth && new Date(selectedMonth + '-01').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
              {dateFilterType === 'year' && selectedYear}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {/* Buscador */}
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar en reportes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white text-gray-700 rounded-lg shadow-sm border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Selector de Departamento */}
          <div className="relative">
            <Building2 size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none" />
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="pl-10 pr-8 py-2 bg-white text-gray-700 font-medium rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors appearance-none cursor-pointer focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Todos los Departamentos</option>
              {filteredDepartments.map(dept => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro de Fechas */}
          <div className="relative" ref={dateFilterRef}>
            <button 
              onClick={() => setShowDateFilter(!showDateFilter)}
              className="flex items-center bg-white text-gray-700 font-medium py-2 px-4 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <Calendar size={18} className="mr-2 text-gray-500" />
              {dateFilterType === 'today' && 'Hoy'}
              {dateFilterType === 'range' && 'Rango de Fechas'}
              {dateFilterType === 'month' && 'Por Mes'}
              {dateFilterType === 'year' && 'Por Año'}
            </button>

            {/* Dropdown del filtro de fechas */}
            {showDateFilter && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-10">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Filtro</label>
                    <select
                      value={dateFilterType}
                      onChange={(e) => setDateFilterType(e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="today">Hoy</option>
                      <option value="range">Rango de Fechas</option>
                      <option value="month">Por Mes</option>
                      <option value="year">Por Año</option>
                    </select>
                  </div>

                  {dateFilterType === 'range' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Inicio</label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Fin</label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          min={startDate}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  )}

                  {dateFilterType === 'month' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Mes</label>
                      <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        max={new Date().toISOString().slice(0, 7)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}

                  {dateFilterType === 'year' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Año</label>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => {
                        setShowDateFilter(false)
                        if (user?.companyId) {
                          loadAllAnalyticsData(user.companyId, selectedDepartment === 'all' ? undefined : selectedDepartment)
                        }
                      }}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Aplicar
                    </button>
                    <button
                      onClick={() => setShowDateFilter(false)}
                      className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {isManagerOrAdmin && (
            <button
              onClick={handleGenerateReport}
              className="flex items-center bg-teal-600 text-white font-medium py-2 px-4 rounded-lg shadow-sm hover:bg-teal-700 transition-colors"
            >
              <Download size={18} className="mr-2" />
              Generar Reporte
            </button>
          )}
        </div>
      </div>

      {/* === TARJETAS DE KPI === */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading || !analyticsKPIs ? (
          <>
            <div className="bg-gray-100 animate-pulse h-32 rounded-xl" />
            <div className="bg-gray-100 animate-pulse h-32 rounded-xl" />
            <div className="bg-gray-100 animate-pulse h-32 rounded-xl" />
            <div className="bg-gray-100 animate-pulse h-32 rounded-xl" />
          </>
        ) : (
          <>
            <KpiCard
              title="Productividad Global"
              value={`${analyticsKPIs.globalProductivity.value}%`}
              trend={`${analyticsKPIs.globalProductivity.trend >= 0 ? '+' : ''}${analyticsKPIs.globalProductivity.trend}%`}
              icon={<TrendingUp size={24} className="text-teal-600" />}
              trendUp={analyticsKPIs.globalProductivity.trend >= 0}
            />
            <KpiCard
              title="Empleados Activos"
              value={analyticsKPIs.activeEmployees.value.toString()}
              trend={`${analyticsKPIs.activeEmployees.trend >= 0 ? '+' : ''}${analyticsKPIs.activeEmployees.trend}%`}
              icon={<Users size={24} className="text-blue-600" />}
              trendUp={analyticsKPIs.activeEmployees.trend >= 0}
            />
            <KpiCard
              title="Tareas Completadas"
              value={analyticsKPIs.completedTasks.value.toString()}
              trend={`${analyticsKPIs.completedTasks.trend >= 0 ? '+' : ''}${analyticsKPIs.completedTasks.trend}%`}
              icon={<CheckCircle size={24} className="text-green-600" />}
              trendUp={analyticsKPIs.completedTasks.trend >= 0}
            />
            <KpiCard
              title="Incidencias Pendientes"
              value={analyticsKPIs.pendingIssues.value.toString()}
              trend={`${analyticsKPIs.pendingIssues.trend >= 0 ? '+' : ''}${analyticsKPIs.pendingIssues.trend}%`}
              icon={<AlertCircle size={24} className="text-amber-600" />}
              trendUp={analyticsKPIs.pendingIssues.trend < 0}
              inverseTrend={true}
            />
          </>
        )}
      </div>

      {/* === GRÁFICOS === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico de Línea: Tendencia de Productividad */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Tendencia de Productividad</h3>
          <div className="h-64">
            {loading || !performanceTrend ? (
              <div className="h-full flex items-center justify-center text-gray-400">
                Cargando datos...
              </div>
            ) : (
              <Line 
                options={commonOptions} 
                data={{
                  labels: performanceTrend.labels,
                  datasets: [
                    {
                      label: 'Productividad (%)',
                      data: performanceTrend.data,
                      borderColor: 'rgb(13, 148, 136)',
                      backgroundColor: 'rgba(13, 148, 136, 0.5)',
                      tension: 0.3,
                    },
                  ],
                }}
              />
            )}
          </div>
        </div>

        {/* Gráfico de Barras: Rendimiento por Dept */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Cumplimiento por Departamento</h3>
          <div className="h-64">
            {loading || !departmentPerformance ? (
              <div className="h-full flex items-center justify-center text-gray-400">
                Cargando datos...
              </div>
            ) : (
              <Bar 
                options={commonOptions} 
                data={{
                  labels: departmentPerformance.labels,
                  datasets: [
                    {
                      label: 'Objetivos Cumplidos',
                      data: departmentPerformance.data,
                      backgroundColor: 'rgba(13, 148, 136, 0.7)',
                    },
                  ],
                }}
              />
            )}
          </div>
        </div>

        {/* Gráfico de Donut: Estado de Tareas */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2 flex flex-col md:flex-row items-center justify-around">
          <div className="w-full md:w-1/3 h-64 flex justify-center">
            {loading || !taskStatus ? (
              <div className="h-full flex items-center justify-center text-gray-400">
                Cargando datos...
              </div>
            ) : (
              <Doughnut 
                options={commonOptions} 
                data={{
                  labels: ['Completadas', 'En Progreso', 'Pendientes'],
                  datasets: [
                    {
                      data: [taskStatus.completed, taskStatus.inProgress, taskStatus.pending],
                      backgroundColor: [
                        'rgba(13, 148, 136, 0.8)', // Teal
                        'rgba(245, 158, 11, 0.8)', // Amber
                        'rgba(239, 68, 68, 0.8)',  // Red
                      ],
                      borderWidth: 1,
                    },
                  ],
                }}
              />
            )}
          </div>
          <div className="w-full md:w-1/2 mt-6 md:mt-0">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Resumen de Actividad</h3>
            {loading || !taskStatus ? (
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
            ) : (
              <>
                <p className="text-gray-600 mb-4">
                  {taskStatus.completed > 50 
                    ? 'La mayoría de las tareas se encuentran completadas satisfactoriamente.' 
                    : 'Se requiere atención en las tareas pendientes.'}
                  {taskStatus.pending > 15 && ' Se requiere atención en las tareas pendientes que han excedido su fecha límite.'}
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tasa de Finalización</span>
                    <span className="font-medium text-gray-800">{taskStatus.completed}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-teal-600 h-2 rounded-full" style={{ width: `${taskStatus.completed}%` }}></div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

// Componente auxiliar para Tarjetas KPI
const KpiCard = ({ title, value, trend, icon, inverseTrend = false }: any) => {
  // Lógica de color para la tendencia
  // Si inverseTrend es false (default): Subir es verde (bueno), Bajar es rojo (malo)
  // Si inverseTrend es true: Subir es rojo (malo), Bajar es verde (bueno)

  let trendColor = 'text-gray-500';
  if (trend.includes('+')) {
    trendColor = inverseTrend ? 'text-red-500' : 'text-green-500';
  } else if (trend.includes('-')) {
    trendColor = inverseTrend ? 'text-green-500' : 'text-red-500';
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-gray-800">{value}</h4>
        <span className={`text-sm font-medium ${trendColor} flex items-center mt-2`}>
          {trend}
          <span className="text-gray-400 ml-1 font-normal">vs mes anterior</span>
        </span>
      </div>
      <div className="p-3 bg-gray-50 rounded-lg">
        {icon}
      </div>
    </div>
  );
};

export default AnalyticsPage;