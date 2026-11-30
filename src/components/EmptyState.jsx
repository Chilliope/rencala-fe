import { CalendarDays } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', description = 'When you add something, it will show up here.', action, icon: Icon = CalendarDays }) {
    return (
        <div className="flex min-h-52 flex-col items-center justify-center px-6 py-10 text-center">
            <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-soft text-brand">
                <Icon size={21} />
            </div>
            <h3 className="font-display text-base font-extrabold text-ink">{title}</h3>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
