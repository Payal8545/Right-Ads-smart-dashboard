import { useData } from '../../context/DataContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useData();

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 bg-navy-darkest border border-border rounded-lg pl-1 pr-4 py-3 shadow-card animate-fade-in min-w-[280px]"
          style={{
            borderLeftWidth: '4px',
            borderLeftColor:
              toast.type === 'success'
                ? '#00E5B0'
                : toast.type === 'error'
                  ? '#FF4D4D'
                  : '#3A86FF',
          }}
        >
          <div className="flex-1 px-3">
            <p className="text-text-primary text-sm font-body">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            className="text-text-secondary hover:text-text-primary transition-colors"
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
