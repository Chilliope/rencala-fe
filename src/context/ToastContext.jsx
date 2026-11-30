import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback(id => {
        setToasts(current => current.filter(toast => toast.id !== id));
    }, []);

    const toast = useCallback((message, type = 'success') => {
        const id = crypto.randomUUID();
        setToasts(current => [...current, { id, message, type }]);
        window.setTimeout(() => removeToast(id), 3600);
    }, [removeToast]);

    const icons = {
        success: CheckCircle2,
        error: AlertCircle,
        info: Info,
    };

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="fixed bottom-5 right-5 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
                {toasts.map(item => {
                    const Icon = icons[item.type] || Info;
                    return (
                        <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-xl shadow-ink/10">
                            <Icon size={18} className={item.type === 'error' ? 'text-rose-500' : 'text-brand'} />
                            <p className="flex-1 text-sm font-medium text-ink">{item.message}</p>
                            <button onClick={() => removeToast(item.id)} className="text-muted hover:text-ink" aria-label="Dismiss notification">
                                <X size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used inside ToastProvider.');
    return context;
}
