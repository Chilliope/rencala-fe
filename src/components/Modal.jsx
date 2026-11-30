import { useEffect } from 'react';
import { X } from 'lucide-react';
import { animate } from 'animejs';

export default function Modal({ open, onClose, title, description, children, size = 'max-w-xl' }) {
    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = event => {
            if (event.key === 'Escape') onClose?.();
        };
        document.addEventListener('keydown', onKeyDown);
        document.body.style.overflow = 'hidden';
        const panel = document.querySelector('[data-modal-panel]');
        let animation;
        if (panel && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            animation = animate(panel, {
                opacity: [0, 1],
                y: [18, 0],
                scale: [.985, 1],
                duration: 360,
                ease: 'out(3)',
            });
        }
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = '';
            animation?.pause();
        };
    }, [open, onClose]);

    if (!open) return null;

    return <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#39372d]/35 p-0 backdrop-blur-[5px] sm:items-center sm:p-5" onMouseDown={event => event.target === event.currentTarget && onClose?.()}>
        <section data-modal-panel className={'max-h-[92vh] w-full overflow-y-auto rounded-t-[30px] border border-white/80 bg-[#fbf8f0] shadow-[0_35px_90px_rgba(52,48,35,.25)] sm:rounded-[30px] ' + size}>
            <header className="sticky top-0 z-10 flex items-start justify-between border-b border-[#eae4d7] bg-[#fbf8f0]/95 px-6 py-5 backdrop-blur">
                <div><h2 className="font-display text-xl font-extrabold tracking-tight text-ink">{title}</h2>{description && <p className="mt-1 text-[12px] text-muted">{description}</p>}</div>
                <button onClick={onClose} className="rounded-xl p-2 text-muted transition hover:bg-[#eee8d9] hover:text-ink" aria-label="Close modal"><X size={18} /></button>
            </header>
            <div className="p-6">{children}</div>
        </section>
    </div>;
}
