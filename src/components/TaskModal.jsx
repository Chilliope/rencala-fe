import { useEffect, useState } from 'react';
import { CalendarClock, Check } from 'lucide-react';
import Modal from './Modal.jsx';
import { Field, inputClass } from './Field.jsx';
import { toLocalInput, fromLocalInput } from '../lib/date.js';

const blank = { title: '', description: '', status: 'todo', priority: 'medium', due_at: '', schedule_id: '' };

export default function TaskModal({ open, onClose, onSave, task = null, schedules = [] }) {
    const [form, setForm] = useState(blank);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return;
        setForm(task ? {
            title: task.title || '',
            description: task.description || '',
            status: task.status || 'todo',
            priority: task.priority || 'medium',
            due_at: task.due_at ? toLocalInput(task.due_at) : '',
            schedule_id: task.schedule_id ? String(task.schedule_id) : '',
        } : blank);
        setError('');
    }, [open, task]);

    function update(key, value) { setForm(current => ({ ...current, [key]: value })); }

    async function submit(event) {
        event.preventDefault();
        setError('');
        setSaving(true);
        try {
            await onSave({
                title: form.title.trim(),
                description: form.description.trim() || null,
                status: form.status,
                priority: form.priority,
                due_at: form.due_at ? fromLocalInput(form.due_at) : null,
                schedule_id: form.schedule_id ? Number(form.schedule_id) : null,
            });
            onClose();
        } catch (saveError) {
            setError(saveError.message || 'Could not save this task.');
        } finally {
            setSaving(false);
        }
    }

    return <Modal open={open} onClose={onClose} title={task ? 'Edit task' : 'A new little step'} description="Give your next action a clear place to land.">
        <form onSubmit={submit} className="space-y-5">
            <Field label="Task name"><input autoFocus maxLength={150} required value={form.title} onChange={e => update('title', e.target.value)} placeholder="What needs your attention?" className={inputClass} /></Field>
            <Field label="A few details" hint="optional"><textarea rows={3} maxLength={20000} value={form.description} onChange={e => update('description', e.target.value)} placeholder="Add a note or a little context…" className={inputClass + ' resize-none'} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Priority"><select value={form.priority} onChange={e => update('priority', e.target.value)} className={inputClass}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></Field>
                <Field label="Status"><select value={form.status} onChange={e => update('status', e.target.value)} className={inputClass}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Due date" hint="optional"><div className="relative"><CalendarClock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input type="datetime-local" value={form.due_at} onChange={e => update('due_at', e.target.value)} className={inputClass + ' pl-10'} /></div></Field>
                <Field label="Attach to schedule" hint="optional"><select value={form.schedule_id} onChange={e => update('schedule_id', e.target.value)} className={inputClass}><option value="">No schedule</option>{schedules.map(schedule => <option value={schedule.id} key={schedule.id}>{schedule.title}</option>)}</select></Field>
            </div>
            {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
            <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="rounded-xl px-5 py-3 text-sm font-bold text-muted hover:bg-canvas">Cancel</button><button disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-50"><Check size={16} />{saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button></div>
        </form>
    </Modal>;
}
