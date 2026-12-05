import { Workflow } from 'lucide-react'

export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark"><Workflow size={20} strokeWidth={2.3} /></span>
      <span>Nexa<span className="brand-accent"> CRM</span></span>
    </div>
  )
}
