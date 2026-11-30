import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, MapPin, Plus, Sparkles } from 'lucide-react';
import api, { getApiError } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { dateKey, formatDate, formatTime, monthLabel, isSameDay } from '../lib/date.js';
import EmptyState from '../components/EmptyState.jsx';
import ScheduleModal from '../components/ScheduleModal.jsx';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function calendarDays(monthDate) {
    const first = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - mondayOffset);
    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(start);
        date.setDate(start.getDate() + index);
        return date;
    });
}

export default function CalendarPage() {
    const toast = useToast();
    const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    const [selected, setSelected] = useState(new Date());
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    async function load() {
        setLoading(true);
        try {
            const from = new Date(month.getFullYear(), month.getMonth(), 1);
            const to = new Date(month.getFullYear(), month.getMonth() + 1, 0, 23, 59, 59);
            const response = await api.get('/schedules', { params: { from: from.toISOString(), to: to.toISOString(), per_page: 100, page: 1 } });
            setSchedules(response.data.data || []);
        } catch (error) {
            toast(getApiError(error, 'Could not load your calendar.'), 'error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, [month]);

    const days = useMemo(() => calendarDays(month), [month]);
    const scheduleMap = useMemo(() => {
        const map = new Map();
        for (const schedule of schedules) {
            const key = dateKey(schedule.starts_at);
            map.set(key, [...(map.get(key) || []), schedule]);
        }
        return map;
    }, [schedules]);
    const selectedSchedules = scheduleMap.get(dateKey(selected)) || [];

    async function saveSchedule(payload) {
        try {
            if (editing) await api.patch('/schedules/' + editing.id, payload);
            else await api.post('/schedules', payload);
            toast(editing ? 'Schedule updated.' : 'A new plan is on your calendar.');
            setEditing(null);
            await load();
        } catch (error) {
            throw new Error(getApiError(error));
        }
    }

    async function deleteSchedule(schedule) {
        if (!window.confirm('Delete “' + schedule.title + '”?')) return;
        try {
            await api.delete('/schedules/' + schedule.id);
            toast('Schedule removed.');
            await load();
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    const changeMonth = amount => setMonth(current => new Date(current.getFullYear(), current.getMonth() + amount, 1));

    return <div className="space-y-6">
        <div data-motion-item className="flex flex-col justify-between gap-4 rounded-[26px] border border-white/80 bg-[#e3dac5] p-5 float-shadow sm:flex-row sm:items-center sm:p-6">
            <div><div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/40 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-[#77704f]"><Sparkles size={12} />Your time, thoughtfully</div><h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#403d30]">A month with intention.</h2><p className="mt-1 text-[12px] text-[#77715f]">Plans are not pressure. They're possibilities.</p></div>
            <button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5f6043] px-5 py-3 text-[11px] font-extrabold text-white shadow-lg shadow-[#5f6043]/15 transition hover:-translate-y-1 hover:bg-[#4f5138]"><Plus size={15} />Add schedule</button>
        </div>

        <section className="grid gap-5 xl:grid-cols-[1.3fr_.8fr]">
            <div data-motion-item className="rounded-[28px] border border-white/80 bg-[#fbf8f0] p-4 float-shadow sm:p-6">
                <div className="mb-6 flex items-center justify-between"><div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-brand">YOUR CALENDAR</p><h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink">{monthLabel(month)}</h3></div><div className="flex items-center gap-1.5"><button onClick={() => { const today = new Date(); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(today); }} className="mr-1 rounded-full px-3 py-2 text-[10px] font-extrabold text-brand hover:bg-soft">Today</button><button onClick={() => changeMonth(-1)} className="grid size-9 place-items-center rounded-xl border border-line text-muted transition hover:bg-canvas hover:text-ink" aria-label="Previous month"><ChevronLeft size={17} /></button><button onClick={() => changeMonth(1)} className="grid size-9 place-items-center rounded-xl border border-line text-muted transition hover:bg-canvas hover:text-ink" aria-label="Next month"><ChevronRight size={17} /></button></div></div>
                <div className="grid grid-cols-7 border-b border-[#eae4d7] pb-3">{weekdays.map(day => <div key={day} className="text-center text-[9px] font-extrabold uppercase tracking-wider text-muted sm:text-[10px]">{day}</div>)}</div>
                <div className="mt-2 grid grid-cols-7 gap-y-1">{days.map(day => { const key = dateKey(day); const entries = scheduleMap.get(key) || []; const outside = day.getMonth() !== month.getMonth(); const active = isSameDay(day, selected); const today = isSameDay(day, new Date()); return <button key={key} onClick={() => setSelected(day)} className={'relative flex min-h-[64px] flex-col items-center rounded-xl px-1 py-2 transition hover:bg-[#f0ecdf] sm:min-h-[88px] sm:py-3 ' + (active ? 'bg-[#e9e4d4] ' : '') + (outside ? 'opacity-35' : '')}><span className={'grid size-7 place-items-center rounded-full text-xs font-bold sm:size-8 sm:text-sm ' + (active ? 'bg-[#666747] text-white' : today ? 'border border-brand text-brand' : 'text-ink')}>{day.getDate()}</span><div className="mt-2 flex min-h-1.5 items-center gap-1">{entries.slice(0, 3).map((entry, index) => <span key={entry.id} className={'size-1.5 rounded-full ' + (index === 0 ? 'bg-[#73734f]' : index === 1 ? 'bg-[#c2b48c]' : 'bg-[#b98b70]')} />)}</div>{entries.length > 0 && <span className="mt-1 hidden text-[8px] font-bold text-muted sm:block">{entries.length} plan{entries.length > 1 ? 's' : ''}</span>}</button>; })}</div>
                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#eae4d7] pt-4 text-[10px] font-semibold text-muted"><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#73734f]" />Schedules</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#c2b48c]" />Other plans</span></div>
            </div>

            <div data-motion-item className="rounded-[28px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-6">
                <div className="flex items-start justify-between gap-2"><div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-brand">DAY VIEW</p><h3 className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">{formatDate(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</h3><p className="mt-1 text-[11px] text-muted">{selectedSchedules.length} plans for this day</p></div><div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#e9e4d4] text-brand"><CalendarDays size={18} /></div></div>
                <div className="mt-5 space-y-3">{selectedSchedules.map((schedule, index) => <div key={schedule.id} className="interactive-lift rounded-[20px] border border-[#eee8dc] bg-[#f6f2e8] p-4"><div className="flex items-start gap-3"><div className={'mt-0.5 h-10 w-1 shrink-0 rounded-full ' + (index % 2 === 0 ? 'bg-[#73734f]' : 'bg-[#c2b48c]')} /><div className="min-w-0 flex-1"><p className="text-[12px] font-extrabold text-ink">{schedule.title}</p><p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-muted"><Clock3 size={11} />{schedule.all_day ? 'All day' : formatTime(schedule.starts_at) + ' — ' + formatTime(schedule.ends_at)}</p>{schedule.location && <p className="mt-1 flex items-center gap-1 text-[10px] text-muted"><MapPin size={11} />{schedule.location}</p>}{schedule.description && <p className="mt-2 text-xs leading-5 text-muted">{schedule.description}</p>}<div className="mt-3 flex gap-3"><button onClick={() => { setEditing(schedule); setModalOpen(true); }} className="text-[10px] font-extrabold text-brand hover:underline">Edit</button><button onClick={() => deleteSchedule(schedule)} className="text-[10px] font-extrabold text-rose-500 hover:underline">Delete</button></div></div></div></div>)}{selectedSchedules.length === 0 && <EmptyState icon={CalendarDays} title="A little open space." description="Nothing planned for this day yet. Add something to look forward to." action={<button onClick={() => { setEditing(null); setModalOpen(true); }} className="rounded-full bg-[#5f6043] px-4 py-2.5 text-[10px] font-bold text-white">Add schedule</button>} />}</div>
            </div>
        </section>
        <ScheduleModal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSave={saveSchedule} schedule={editing} selectedDate={selected} />
    </div>;
}
