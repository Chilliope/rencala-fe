import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, description, children, size = 'max-w-xl' }) {
    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = event => {
            if (event.key === 'Escape') onClose?.();
        };
        document.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-5" onMouseDown={event => event.target === event.currentTarget && onClose?.()}>
            <section className={`page-enter max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] border border-white/70 bg-white shadow-2xl shadow-ink/20 sm:rounded-[28px] ${size}`}>
                <header className="sticky top-0 z-10 flex items-start justify-between border-b border-line bg-white/95 px-6 py-5 backdrop-blur">
                    <div>
                        <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">{title}</h2>
                        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
                    </div>
                    <button onClick={onClose} className="rounded-xl p-2 text-muted transition hover:bg-canvas hover:text-ink" aria-label="Close modal">
                        <X size={18} />
                    </button>
                </header>
                <div className="p-6">{children}</div>
            </section>
        </div>
    );
}
