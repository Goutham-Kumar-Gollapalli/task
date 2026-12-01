import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import './Toast.css'

function Toast({ toast, onDismiss }) {
  if (!toast) return null

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'success'
        ? CheckCircle2
        : Info

  return (
    <div className={`niyutam-toast niyutam-toast--${toast.type}`} role="status" aria-live="polite">
      <Icon size={16} aria-hidden="true" />
      <span>{toast.message}</span>
      <button type="button" className="niyutam-toast__close" onClick={onDismiss} aria-label="Close notification">
        <X size={14} />
      </button>
    </div>
  )
}

export default Toast
