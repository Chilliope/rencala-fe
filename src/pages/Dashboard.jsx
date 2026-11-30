import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Check, CheckCircle2, Clock3, ListTodo, Plus, Sparkles, Target, TrendingUp } from 'lucide-react';
import api, { getApiError } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, formatTime, greeting, isSameDay } from '../lib/date.js';
import LoadingScreen from '../components/LoadingScreen.jsx';
import TaskItem from '../components/TaskItem.jsx';
import TaskModal from '../components/TaskModal.jsx';

function StatCard({ label, value, note, icon: Icon, tint = 'sand' }) {
    const tones = {
        sand: 'bg-[#eee7d7] text-[#77704f]',
        olive: 'bg-[#e6e5d3] text-[#6e704b]',
        clay: 'bg-[#efe0d4] text-[#a37458]',
        stone: 'bg-[#e7e5df] text-[#77756b]',
    };
    return <div data-motion-item className="interactive-lift rounded-[25px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-6">
        <div className="flex items-center justify-between"><span className="text-[11px] font-bold tracking-wide text-muted">{label}</span><span className={'grid size-10 place-items-center rounded-2xl ' + tones[tint]}><Icon size={18} /></span></div>
        <p className="mt-5 font-display text-[34px] font-extrabold tracking-[-.07em] text-ink">{value}</p>
        <p className="mt-1 text-[10px] font-medium text-muted">{note}</p>
    </div>;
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

    return <div className="space-y-7">
        <section data-motion-item className="relative overflow-hidden rounded-[32px] border border-white/80 bg-[#ded5bd] px-6 py-7 float-shadow sm:px-9 sm:py-9">
            <div className="absolute -right-16 -top-24 size-80 rounded-full border border-white/45" />
            <div className="absolute -right-2 -top-12 size-56 rounded-full border border-white/45" />
            <div className="absolute -bottom-28 right-[18%] size-56 rounded-full bg-[#c8bd9f]/35 blur-2xl" />
            <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-[#f7f3e8]/60 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.18em] text-[#77704f]"><Sparkles size={12} />{greeting()} · YOUR DAILY SPACE</div>
                <h2 className="mt-5 font-display text-[34px] font-extrabold leading-[1.08] tracking-[-.065em] text-[#413e30] sm:text-[46px]">Hey, {user?.name?.split(' ')[0] || 'there'}.<br /><span className="text-[#777650]">Let's make today count.</span></h2>
                <p className="mt-3 max-w-md text-[13px] leading-6 text-[#716b58]">A little plan can make a little more room to breathe. Here's where your day is at.</p>
                <button onClick={() => setModalOpen(true)} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#5f6043] px-5 py-3 text-[11px] font-extrabold text-[#fffdf6] shadow-[0_8px_22px_rgba(75,74,49,.2)] transition hover:-translate-y-1 hover:bg-[#4f5138]"><Plus size={15} />Add a task</button>
            </div>
            <div className="floating-card absolute bottom-5 right-7 hidden w-[220px] rounded-[25px] border border-white/75 bg-[#fbf8ef]/85 p-4 shadow-[0_20px_45px_rgba(85,77,55,.14)] backdrop-blur-md sm:block">
                <div className="flex items-center justify-between"><span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-muted">Your progress</span><span className="text-xs font-extrabold text-brand">{progress}%</span></div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e6dfcf]"><div className="h-full rounded-full bg-[#85845b] transition-all duration-700" style={{ width: progress + '%' }} /></div>
                <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-[#6b6a4a]"><CheckCircle2 size={14} />One step at a time.</div>
            </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="All tasks" value={tasks.length} note="Everything on your plate" icon={ListTodo} />
            <StatCard label="Still in motion" value={openTasks.length} note="Tasks ready for your attention" icon={Target} tint="olive" />
            <StatCard label="Completed" value={completed} note={progress + '% of your list so far'} icon={CheckCircle2} tint="stone" />
            <StatCard label="Due today" value={todayTasks.length} note="A gentle focus for today" icon={Clock3} tint="clay" />
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.25fr_.85fr]">
            <div data-motion-item className="rounded-[28px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-6">
                <div className="flex items-center justify-between gap-3"><div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-brand">YOUR FOCUS</p><h3 className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">A few things to move forward</h3></div><Link to="/app/tasks" className="inline-flex items-center gap-1 rounded-full bg-[#eee8d9] px-3 py-2 text-[10px] font-extrabold text-[#6d6b4c] transition hover:bg-[#e4dcc8]">All tasks <ArrowUpRight size={13} /></Link></div>
                <div className="mt-5 space-y-2.5">{openTasks.slice(0, 5).map(task => <TaskItem key={task.id} task={task} compact onComplete={completeTask} />)}
                    {openTasks.length === 0 && <div className="rounded-[22px] bg-[#f1ecdf] px-5 py-9 text-center"><div className="mx-auto grid size-11 place-items-center rounded-2xl bg-[#e3e2d0] text-brand"><Check size={20} /></div><p className="mt-3 text-sm font-bold text-ink">You're all caught up.</p><p className="mt-1 text-xs text-muted">A lovely little bit of breathing room.</p></div>}
                </div>
                {openTasks.length > 5 && <Link to="/app/tasks" className="mt-4 block text-center text-[10px] font-extrabold text-muted hover:text-brand">View {openTasks.length - 5} more tasks</Link>}
            </div>

            <div data-motion-item className="rounded-[28px] border border-white/80 bg-[#fbf8f0] p-5 float-shadow sm:p-6">
                <div className="flex items-center justify-between"><div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-brand">COMING UP</p><h3 className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">Your next plans</h3></div><Link to="/app/calendar" className="grid size-10 place-items-center rounded-2xl bg-[#eee8d9] text-brand transition hover:-translate-y-0.5 hover:bg-[#e4dcc8]"><CalendarDays size={17} /></Link></div>
                <div className="mt-5 space-y-3">{upcoming.map((schedule, index) => <div key={schedule.id} className="interactive-lift flex gap-3 rounded-[20px] border border-[#eee8da] bg-[#f4f0e6] p-3.5">
                    <div className={'flex w-12 shrink-0 flex-col items-center justify-center rounded-2xl ' + (index === 0 ? 'bg-[#68694a] text-[#fbf8ef]' : 'bg-[#e6dfcf] text-[#6f704b]')}><span className="text-[9px] font-extrabold uppercase">{formatDate(schedule.starts_at, { month: 'short' })}</span><span className="font-display text-xl font-extrabold leading-6">{new Date(schedule.starts_at).getDate()}</span></div>
                    <div className="min-w-0 flex-1 self-center"><p className="truncate text-[12px] font-extrabold text-ink">{schedule.title}</p><p className="mt-1 text-[10px] font-semibold text-muted">{schedule.all_day ? 'All day' : formatTime(schedule.starts_at)}{schedule.location ? ' · ' + schedule.location : ''}</p></div>
                </div>)}
                    {upcoming.length === 0 && <div className="rounded-[22px] bg-[#f1ecdf] px-5 py-9 text-center"><CalendarDays size={22} className="mx-auto text-muted" /><p className="mt-3 text-sm font-bold text-ink">Nothing on the calendar yet.</p><p className="mt-1 text-xs text-muted">Make space for something good.</p><Link to="/app/calendar" className="mt-3 inline-block text-[10px] font-extrabold text-brand">Add a schedule</Link></div>}
                </div>
                <div className="mt-5 flex items-center gap-2 rounded-2xl border border-[#e7e1d1] bg-[#f7f3e8] px-3.5 py-3 text-[10px] font-semibold text-[#77704f]"><TrendingUp size={14} />Every completed step counts.</div>
            </div>
        </section>
        <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={saveTask} schedules={schedules} />
    </div>;
}
