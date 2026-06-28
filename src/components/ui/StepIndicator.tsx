import { Check } from 'lucide-react'

interface StepIndicatorProps {
  steps: string[]
  current: number
}

export function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                done ? 'bg-cm-green text-white' : active ? 'bg-gov-700 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {done ? <Check size={14} /> : i + 1}
              </div>
              <span className={`text-xs whitespace-nowrap hidden sm:block ${active ? 'text-gov-700 font-medium' : done ? 'text-cm-green' : 'text-gray-400'}`}>
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 w-8 sm:w-16 mx-1 transition-colors ${i < current ? 'bg-cm-green' : 'bg-gray-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
