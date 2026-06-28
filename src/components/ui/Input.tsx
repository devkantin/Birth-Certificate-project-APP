import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  required?: boolean
}

export function Input({ label, error, hint, required, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
          {label} {required && <span className="text-cm-red">*</span>}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={`rounded-md border px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gov-500 focus:border-gov-500 disabled:bg-gray-50 disabled:text-gray-500 ${error ? 'border-cm-red bg-red-50' : 'border-gray-300 bg-white'} ${className}`}
      />
      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-cm-red">{error}</p>}
    </div>
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  required?: boolean
}

export function Textarea({ label, error, required, className = '', id, ...props }: TextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
          {label} {required && <span className="text-cm-red">*</span>}
        </label>
      )}
      <textarea
        id={inputId}
        {...props}
        className={`rounded-md border px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gov-500 focus:border-gov-500 disabled:bg-gray-50 resize-none ${error ? 'border-cm-red bg-red-50' : 'border-gray-300 bg-white'} ${className}`}
      />
      {error && <p className="text-xs text-cm-red">{error}</p>}
    </div>
  )
}
