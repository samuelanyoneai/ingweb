// Este componente crea una etiqueta <label> y un <input> estilizados
type FormInputProps = {
  label: string;
  id?: string;
  name?: string;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  min?: string;
  max?: string;
  maxLength?: number;
}

// Lo que hace el componente: renderiza un campo de formulario con etiqueta
const FormInput = ({ 
  label, 
  id, 
  name,
  type = 'text', 
  placeholder, 
  disabled = false,
  value,
  onChange,
  required = false,
  min,
  max,
  maxLength
}: FormInputProps) => {
  const inputId = id || name || label.toLowerCase().replace(/\s+/g, '-')
  const inputName = name || id || label.toLowerCase().replace(/\s+/g, '-')
  
  return (
    <div className="sm:col-span-1">
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="mt-1">
        <input
          type={type}
          name={inputName}
          id={inputId}
          placeholder={placeholder}
          disabled={disabled}
          value={value}
          onChange={onChange}
          required={required}
          min={min}
          max={max}
          maxLength={maxLength}
          className={
            "block w-full rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-400 shadow-sm " +
            "focus:border-primary-500 focus:ring-primary-500 sm:text-sm disabled:bg-gray-100"
          }
        />
      </div>
    </div>
  )
}

export default FormInput