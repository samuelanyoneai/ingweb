

type Props = {
  search: string
  setSearch: (s: string) => void
  status: string
  setStatus: (s: string) => void
}

const TasksFilters = ({ search, setSearch, status, setStatus }: Props) => {
  return (
    <div className="bg-white rounded-md p-4 border border-gray-100 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar tareas..."
          className="border rounded px-3 py-2 w-full"
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded px-3 py-2 w-full">
          <option value="">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="Iniciada">Iniciada</option>
          <option value="En Progreso">En Progreso</option>
          <option value="Completada">Completada</option>
          <option value="Cancelada">Cancelada</option>
        </select>

        <select className="border rounded px-3 py-2 w-full">
          <option>Todas las prioridades</option>
          <option>Alta</option>
          <option>Media</option>
          <option>Baja</option>
        </select>
      </div>
    </div>
  )
}

export default TasksFilters
