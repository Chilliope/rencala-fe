import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import Modal from './Modal.jsx';
import { Field, inputClass } from './Field.jsx';
import { toLocalInput, fromLocalInput } from '../lib/date.js';

const blank = { title: '', description: '', starts_at: '', ends_at: '', all_day: false, location: '' };

export default function ScheduleModal({ open, onClose, onSave, schedule = null, selectedDate = null }) {
    const [form, setForm] = useState(blank);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return;
        if (schedule) {
            setForm({
                title: schedule.title || '',
                description: schedule.description || '',
                starts_at: toLocalInput(schedule.starts_at),
                ends_at: toLocalInput(schedule.ends_at),
                all_day: Boolean(schedule.all_day),
                location: schedule.location || '',
            });
        } else {
            const start = selectedDate ? new Date(selectedDate) : new Date();
            if (selectedDate) start.setHours(9, 0, 0, 0);
            const end = new Date(start.getTime() + 60 * 60 * 1000);
            setForm({ ...blank, starts_at: toLocalInput(start), ends_at: toLocalInput(end) });
        }
        setError('');
    }, [open, schedule, selectedDate]);

    function update(key, value) { setForm(current => ({ ...current, [key]: value })); }

    async function submit(event) {
        event.preventDefault();
        setError('');
        if (new Date(form.ends_at) <= new Date(form.starts_at)) {
            setError('The end time must be later than the start time.');
            return;
        }
        setSaving(true);
        try {
            await onSave({
                title: form.title.trim(),
                description: form.description.trim() || null,
                starts_at: fromLocalInput(form.starts_at),
                ends_at: fromLocalInput(form.ends_at),
                all_day: form.all_day,
                location: form.location.trim() || null,
            });
            onClose();
        } catch (saveError) {
            setError(saveError.message || 'Could not save this schedule.');
        } finally {
            setSaving(false);
        }
    }

    return <Modal open={open} onClose={onClose} title={schedule ? 'Edit schedule' : 'Make time for it'} description="Put something meaningful on your calendar.">
        <form onSubmit={submit} className="space-y-5">
            <Field label="What's happening?"><input autoFocus required maxLength={150} value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Coffee with a friend" className={inputClass} /></Field>
            <Field label="Description" hint="optional"><textarea rows={2} value={form.description} onChange={e => update('description', e.target.value)} placeholder="Any details worth remembering…" className={inputClass + ' resize-none'} /></Field>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Starts"><input type="datetime-local" required value={form.starts_at} onChange={e => update('starts_at', e.target.value)} className={inputClass} /></Field><Field label="Ends"><input type="datetime-local" required value={form.ends_at} onChange={e => update('ends_at', e.target.value)} className={inputClass} /></Field></div>
            <Field label="Location" hint="optional"><input maxLength={180} value={form.location} onChange={e => update('location', e.target.value)} placeholder="Where will it be?" className={inputClass} /></Field>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-3"><input type="checkbox" checked={form.all_day} onChange={e => update('all_day', e.target.checked)} className="size-4 accent-brand" /><span className="text-sm font-semibold text-ink">This is an all-day event</span></label>
            {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
            <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="rounded-xl px-5 py-3 text-sm font-bold text-muted hover:bg-canvas">Cancel</button><button disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-50"><CalendarDays size={16} />{saving ? 'Saving…' : schedule ? 'Save changes' : 'Create schedule'}</button></div>
        </form>
    </Modal>;
}
