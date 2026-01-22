import { Edit, Trash2 } from 'lucide-react'
import type { Profile } from '../../types/profile.types'

// --- Sub-Componente: Badge de Estado ---
const StatusBadge = ({ status }: { status: string }) => {
  const colors: Record<string, string> = {
    Activo: 'bg-green-100 text-green-800',
    Inactivo: 'bg-red-100 text-red-800',
    'En Pausa': 'bg-yellow-100 text-yellow-800',
  }
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-800'
        }`}
    >
      {status}
    </span>
  )
}

// --- Componente Principal: La Tabla (Responsiva) ---
type ProfileTableProps = {
  profiles: Profile[]
  onEdit?: (profileId: string | number) => void
  onDelete?: (profileId: string | number) => void
}

const ProfileTable = ({ profiles, onEdit, onDelete }: ProfileTableProps) => {
  return (
    <div className="w-full">
      {/* VISTA MÓVIL: Tarjetas */}
      <div className="md:hidden space-y-4">
        {profiles.map((profile) => (
          <div key={profile.id} className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm flex items-start space-x-4">
            {/* Avatar */}
            <div className="h-12 w-12 flex-shrink-0 rounded-full overflow-hidden bg-gray-200">
              <img
                className="h-full w-full object-cover"
                src={profile.avatarUrl}
                alt={profile.name}
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 truncate">{profile.name}</h3>
                  <p className="text-xs text-gray-500">{profile.role}</p>
                </div>
                <StatusBadge status={profile.status} />
              </div>

              <p className="text-xs text-gray-400 mt-1 truncate">{profile.email}</p>

              <div className="flex justify-end mt-3 space-x-3">
                {onEdit && (
                  <button 
                    onClick={() => onEdit(profile.id)}
                    className="text-gray-400 hover:text-blue-600 flex items-center text-xs transition-colors"
                  >
                    <Edit size={14} className="mr-1" /> Editar
                  </button>
                )}
                {onDelete && (
                  <button 
                    onClick={() => onDelete(profile.id)}
                    className="text-gray-400 hover:text-red-600 flex items-center text-xs transition-colors"
                  >
                    <Trash2 size={14} className="mr-1" /> Eliminar
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* VISTA ESCRITORIO: Tabla */}
      <table className="min-w-full table-fixed divide-y divide-gray-200 hidden md:table">
        <thead className="bg-gray-50">
          <tr>
            <th className="w-1/3 px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Nombre
            </th>
            <th className="hidden md:table-cell px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Rol
            </th>
            <th className="w-1/6 px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th className="hidden md:table-cell px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th className="w-1/6 px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {profiles.map((profile) => (
            <tr key={profile.id} className="hover:bg-gray-50">
              <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="h-10 w-10 flex-shrink-0 rounded-full overflow-hidden bg-gray-200">
                    <img
                      className="h-full w-full object-cover"
                      src={profile.avatarUrl}
                      alt={profile.name}
                    />
                  </div>
                  <div className="ml-4 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{profile.name}</div>
                    <div className="text-xs text-gray-500 md:hidden truncate">{profile.role}</div>
                  </div>
                </div>
              </td>
              <td className="hidden md:table-cell px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-700">{profile.role}</div>
              </td>
              <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                <StatusBadge status={profile.status} />
              </td>
              <td className="hidden md:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                {profile.email}
              </td>
              <td className="px-4 md:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                {onEdit && (
                  <button 
                    onClick={() => onEdit(profile.id)}
                    className="text-gray-500 hover:text-blue-600 px-2 transition-colors"
                    title="Editar empleado"
                  >
                    <Edit size={18} />
                  </button>
                )}
                {onDelete && (
                  <button 
                    onClick={() => onDelete(profile.id)}
                    className="text-gray-500 hover:text-red-600 px-2 transition-colors"
                    title="Eliminar empleado"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProfileTable