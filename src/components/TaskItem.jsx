import { Check, Circle, Clock3, Pencil, Trash2 } from 'lucide-react';
import { formatDate, formatTime } from '../lib/date.js';

const priorityStyles = {
    urgent: 'bg-rose-50 text-rose-700',
    high: 'bg-orange-50 text-orange-700',
    medium: 'bg-amber-50 text-amber-700',
    low: 'bg-[#edf3ee] text-[#60756a]',
};

export default function TaskItem({ task, onComplete, onEdit, onDelete, compact = false }) {
    const completed = task.status === 'completed';
    return <div className={'group flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-4 transition hover:border-[#d6e3d8] hover:shadow-[0_8px_28px_rgba(29,64,52,0.045)] ' + (completed ? 'opacity-70' : '')}>
        <button onClick={() => onComplete(task)} disabled={completed || task.status === 'cancelled'} className={'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition ' + (completed ? 'border-brand bg-brand text-white' : 'border-[#cbd5cc] text-transparent hover:border-brand')} aria-label="Complete task">{completed ? <Check size={12} strokeWidth={3} /> : <Circle size={10} fill="currentColor" />}</button>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className={'text-sm font-bold ' + (completed ? 'text-muted line-through' : 'text-ink')}>{task.title}</p><span className={'rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ' + (priorityStyles[task.priority] || priorityStyles.medium)}>{task.priority || 'medium'}</span></div>{task.description && !compact && <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{task.description}</p>}<div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-muted">{task.due_at && <span className="inline-flex items-center gap-1"><Clock3 size={12} />{formatDate(task.due_at, { month: 'short', day: 'numeric' })} · {formatTime(task.due_at)}</span>}<span className="text-[#a0aaa3]">{task.status.replace('_', ' ')}</span></div></div>
        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">{onEdit && <button onClick={() => onEdit(task)} className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-brand" aria-label="Edit task"><Pencil size={14} /></button>}{onDelete && <button onClick={() => onDelete(task)} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600" aria-label="Delete task"><Trash2 size={14} /></button>}</div>
    </div>;
}
