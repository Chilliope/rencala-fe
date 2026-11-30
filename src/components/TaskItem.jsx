import { Check, Circle, Clock3, Pencil, Trash2 } from 'lucide-react';
import { formatDate, formatTime } from '../lib/date.js';

const priorityStyles = {
    urgent: 'bg-[#f1dfd6] text-[#a45f49]',
    high: 'bg-[#efe3d3] text-[#a4774e]',
    medium: 'bg-[#eee8d9] text-[#82784e]',
    low: 'bg-[#e8e7dc] text-[#6e7353]',
};

export default function TaskItem({ task, onComplete, onEdit, onDelete, compact = false }) {
    const completed = task.status === 'completed';
    return <div className={'group flex items-start gap-3 rounded-[19px] border border-[#eee8dc] bg-[#f8f5ed] px-4 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d9d1bd] hover:bg-white hover:shadow-[0_12px_28px_rgba(77,69,49,.07)] ' + (completed ? 'opacity-70' : '')}>
        <button onClick={() => onComplete(task)} disabled={completed || task.status === 'cancelled'} className={'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition ' + (completed ? 'border-[#6d704c] bg-[#6d704c] text-white' : 'border-[#c9c0aa] text-transparent hover:border-[#73734f]')} aria-label="Complete task">{completed ? <Check size={12} strokeWidth={3} /> : <Circle size={10} fill="currentColor" />}</button>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className={'text-[12px] font-bold ' + (completed ? 'text-muted line-through' : 'text-ink')}>{task.title}</p><span className={'rounded-full px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider ' + (priorityStyles[task.priority] || priorityStyles.medium)}>{task.priority || 'medium'}</span></div>{task.description && !compact && <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-muted">{task.description}</p>}<div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-semibold text-muted">{task.due_at && <span className="inline-flex items-center gap-1"><Clock3 size={11} />{formatDate(task.due_at, { month: 'short', day: 'numeric' })} · {formatTime(task.due_at)}</span>}<span className="text-[#a0a090]">{task.status.replace('_', ' ')}</span></div></div>
        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">{onEdit && <button onClick={() => onEdit(task)} className="rounded-lg p-2 text-muted hover:bg-[#eee8d9] hover:text-brand" aria-label="Edit task"><Pencil size={14} /></button>}{onDelete && <button onClick={() => onDelete(task)} className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600" aria-label="Delete task"><Trash2 size={14} /></button>}</div>
    </div>;
}
