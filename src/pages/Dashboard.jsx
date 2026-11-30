import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, CheckCircle2, Clock3, ListTodo, Plus, Sparkles, Target, TrendingUp } from 'lucide-react';
import api, { getApiError } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, formatTime, greeting, isSameDay } from '../lib/date.js';
import LoadingScreen from '../components/LoadingScreen.jsx';
import TaskItem from '../components/TaskItem.jsx';
import TaskModal from '../components/TaskModal.jsx';

function StatCard({ label, value, note, icon: Icon, tone = 'green' }) {
    const tones = { green: 'bg-[#eaf2eb] text-brand', lime: 'bg-[#f0f5dc] text-[#74852b]', blue: 'bg-[#ebf0f6] text-[#526e91]', peach: 'bg-[#f8eee7] text-[#ad7957]' };
    return <div className="rounded-[22px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-muted">{label}</span><span className={'grid size-9 place-items-center rounded-xl ' + tones[tone]}><Icon size={17} /></span></div><p className="mt-5 font-display text-[32px] font-extrabold tracking-[-0.06em] text-ink">{value}</p><p className="mt-1 text-[11px] font-medium text-muted">{note}</p></div>;
}

export default function Dashboard() {
    const { user } = useAuth();
    const toast = useToast();
    const [tasks, setTasks] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const now = new Date();

    async function load() {
        setLoading(true);
        try {
            const from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const to = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14, 23, 59, 59);
            const responses = await Promise.all([
                api.get('/tasks', { params: { per_page: 100, page: 1 } }),
                api.get('/schedules', { params: { per_page: 100, page: 1, from: from.toISOString(), to: to.toISOString() } }),
            ]);
            setTasks(responses[0].data.data || []);
            setSchedules(responses[1].data.data || []);
        } catch (error) {
            toast(getApiError(error, 'Could not load your planner.'), 'error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, []);

    const completed = tasks.filter(task => task.status === 'completed').length;
    const openTasks = tasks.filter(task => task.status === 'todo' || task.status === 'in_progress');
    const todayTasks = openTasks.filter(task => task.due_at && isSameDay(task.due_at, now));
    const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    const upcoming = useMemo(() => schedules.slice().sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at)).slice(0, 3), [schedules]);

    async function saveTask(payload) {
        try {
            await api.post('/tasks', payload);
            toast('Task added to your list.');
            await load();
        } catch (error) {
            throw new Error(getApiError(error));
        }
    }

    async function completeTask(task) {
        try {
            await api.post('/tasks/' + task.id + '/complete');
            toast('One thing off your mind. Nice work.');
            await load();
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    if (loading) return <LoadingScreen />;

    return <div className="page-enter space-y-7">
        <section className="relative overflow-hidden rounded-[28px] bg-[#234b3b] px-6 py-7 text-white sm:px-9 sm:py-9"><div className="absolute -right-16 -top-28 size-72 rounded-full border border-white/10" /><div className="absolute -right-2 -top-16 size-48 rounded-full border border-white/10" /><div className="relative z-10 max-w-2xl"><div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-lime"><Sparkles size={13} />{greeting()}</div><h2 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-[-0.05em] sm:text-[38px]">Hey, {user?.name?.split(' ')[0] || 'there'}.<br />Let's make today count.</h2><p className="mt-3 max-w-md text-sm leading-6 text-white/65">Small steps still move you forward. Here's a little look at your day.</p><button onClick={() => setModalOpen(true)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-lime px-4 py-3 text-xs font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-[#e4f78b]"><Plus size={15} />Add a task</button></div><div className="absolute bottom-0 right-5 hidden h-[90%] w-[32%] items-end justify-center sm:flex"><div className="relative mb-0 flex h-[76%] w-[180px] items-center justify-center rounded-t-[100px] border border-white/10 bg-gradient-to-b from-[#91af91]/20 to-[#91af91]/5"><div className="absolute -top-8 left-1/2 size-20 -translate-x-1/2 rounded-full border border-white/10 bg-[#d8e4c3]/10" /><div className="space-y-2 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur"><div className="h-1.5 w-20 rounded-full bg-lime/80" /><div className="h-1.5 w-14 rounded-full bg-white/35" /><div className="h-1.5 w-16 rounded-full bg-white/20" /><div className="mt-4 flex items-center gap-2 text-[9px] font-bold text-white/75"><CheckCircle2 size={13} className="text-lime" />YOU'VE GOT THIS</div></div></div></div></section>
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="All tasks" value={tasks.length} note="Everything on your plate" icon={ListTodo} /><StatCard label="Still in motion" value={openTasks.length} note="Tasks ready for your attention" icon={Target} tone="lime" /><StatCard label="Completed" value={completed} note={progress + '% of your list so far'} icon={CheckCircle2} tone="blue" /><StatCard label="Due today" value={todayTasks.length} note="A gentle focus for today" icon={Clock3} tone="peach" /></section>
        <section className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
            <div className="rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-brand">YOUR FOCUS</p><h3 className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">A few things to move forward</h3></div><Link to="/app/tasks" className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">All tasks <ArrowRight size={13} /></Link></div><div className="mt-5 space-y-2.5">{openTasks.slice(0, 5).map(task => <TaskItem key={task.id} task={task} compact onComplete={completeTask} />)}{openTasks.length === 0 && <div className="rounded-2xl bg-canvas px-5 py-9 text-center"><div className="mx-auto grid size-11 place-items-center rounded-2xl bg-[#eaf2eb] text-brand"><Check size={20} /></div><p className="mt-3 text-sm font-bold text-ink">You're all caught up.</p><p className="mt-1 text-xs text-muted">A lovely little bit of breathing room.</p></div>}</div></div>
            <div className="rounded-[24px] border border-line bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-brand">COMING UP</p><h3 className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">Your next plans</h3></div><Link to="/app/calendar" className="grid size-9 place-items-center rounded-xl bg-canvas text-brand hover:bg-soft"><CalendarDays size={17} /></Link></div><div className="mt-5 space-y-3">{upcoming.map((schedule, index) => <div key={schedule.id} className="flex gap-3 rounded-2xl bg-canvas p-3.5"><div className={'flex w-12 shrink-0 flex-col items-center justify-center rounded-xl ' + (index === 0 ? 'bg-brand text-white' : 'bg-white text-brand')}><span className="text-[9px] font-extrabold uppercase">{formatDate(schedule.starts_at, { month: 'short' })}</span><span className="font-display text-xl font-extrabold leading-6">{new Date(schedule.starts_at).getDate()}</span></div><div className="min-w-0 flex-1 self-center"><p className="truncate text-sm font-bold text-ink">{schedule.title}</p><p className="mt-1 text-[10px] font-semibold text-muted">{schedule.all_day ? 'All day' : formatTime(schedule.starts_at)}{schedule.location ? ' · ' + schedule.location : ''}</p></div></div>)}{upcoming.length === 0 && <div className="rounded-2xl bg-canvas px-5 py-9 text-center"><CalendarDays size={22} className="mx-auto text-muted" /><p className="mt-3 text-sm font-bold text-ink">Nothing on the calendar yet.</p><p className="mt-1 text-xs text-muted">Make space for something good.</p><Link to="/app/calendar" className="mt-3 inline-block text-xs font-extrabold text-brand">Add a schedule</Link></div>}</div><div className="mt-5 flex items-center gap-2 rounded-xl border border-[#e5ecdf] bg-[#f7faef] px-3.5 py-3 text-[11px] font-semibold text-[#66784b]"><TrendingUp size={15} />Every completed step counts.</div></div>
        </section>
        <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={saveTask} schedules={schedules} />
    </div>;
}
