import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastItem } from '../../hooks/useToast';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'success' ? (
            <CheckCircle2 size={18} color="var(--success)" />
          ) : toast.variant === 'warning' || toast.variant === 'error' ? (
            <AlertCircle
              size={18}
              color={toast.variant === 'error' ? 'var(--error)' : 'var(--warning)'}
            />
          ) : (
            <Info size={18} color="var(--primary)" />
          );

        return (
          <div key={toast.id} className="toast-item" role="status">
            {icon}
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                padding: 4,
              }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
