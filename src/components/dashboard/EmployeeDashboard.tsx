import { useAppStore } from '../../store/appStore'
import useTasksStore from '../../store/tasksStore'
import { CheckCircle2, Clock, AlertCircle, Calendar } from 'lucide-react'

const EmployeeDashboard = () => {
    const { user } = useAppStore()
    const { tasks } = useTasksStore()

    // Filtrar tareas del empleado
    const myTasks = tasks.filter(t => t.assignee === user?.name)
    const pendingTasks = myTasks.filter(t => t.status === 'Pendiente' || t.status === 'Iniciada').length
    const inProgressTasks = myTasks.filter(t => t.status === 'En Progreso').length
    const completedTasks = myTasks.filter(t => t.status === 'Completada').length

    const recentTasks = myTasks.slice(0, 5)

    // Calcular porcentaje de desempeño real
    const totalTasks = myTasks.length
    const performancePercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    return (
        <div className="space-y-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Hola, {user?.name?.split(' ')[0]} 👋</h1>
                <p className="text-gray-600">Aquí tienes un resumen de tu actividad y tareas pendientes.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Tareas Pendientes</p>
                        <h3 className="text-2xl font-bold text-gray-800">{pendingTasks}</h3>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded-lg text-yellow-600">
                        <AlertCircle size={24} />
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">En Progreso</p>
                        <h3 className="text-2xl font-bold text-gray-800">{inProgressTasks}</h3>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                        <Clock size={24} />
                    </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Completadas</p>
                        <h3 className="text-2xl font-bold text-gray-800">{completedTasks}</h3>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg text-green-600">
                        <CheckCircle2 size={24} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* My Tasks List */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Mis Tareas Recientes</h3>
                    <div className="space-y-4">
                        {recentTasks.length > 0 ? (
                            recentTasks.map(task => (
                                <div key={task.id} className="flex items-start p-3 bg-gray-50 rounded-lg">
                                    <div className={`w-2 h-2 mt-2 rounded-full mr-3 ${task.status === 'Completada' ? 'bg-green-500' :
                                            task.status === 'En Progreso' ? 'bg-blue-500' : 'bg-yellow-500'
                                        }`} />
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-900">{task.title}</h4>
                                        <p className="text-xs text-gray-500 mt-1">{task.description}</p>
                                        <div className="flex items-center mt-2 text-xs text-gray-400">
                                            <Calendar size={12} className="mr-1" />
                                            {task.date || 'Sin fecha'}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-sm">No tienes tareas asignadas.</p>
                        )}
                    </div>
                </div>

                {/* Performance Widget */}
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
                    <h3 className="text-lg font-semibold mb-2">Tu Desempeño</h3>
                    <p className="opacity-90 mb-6">
                        {totalTasks === 0 
                            ? 'No tienes tareas asignadas todavía.'
                            : performancePercentage >= 70
                            ? `¡Excelente trabajo! Has completado el ${performancePercentage}% de tus tareas.`
                            : performancePercentage >= 40
                            ? `Buen progreso. Has completado el ${performancePercentage}% de tus tareas.`
                            : `Tienes ${pendingTasks} tareas pendientes. ¡Puedes lograrlo!`
                        }
                    </p>
                    <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
                        <div className="flex justify-between text-sm mb-1">
                            <span>Tareas Completadas</span>
                            <span>{performancePercentage}%</span>
                        </div>
                        <div className="w-full bg-black/20 rounded-full h-2">
                            <div className="bg-white h-2 rounded-full transition-all" style={{ width: `${performancePercentage}%` }}></div>
                        </div>
                        <div className="flex justify-between text-xs mt-2 opacity-75">
                            <span>{completedTasks} de {totalTasks} tareas</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default EmployeeDashboard
