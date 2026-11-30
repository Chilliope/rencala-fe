import { useEffect, useMemo, useState } from 'react';
import { CheckCheck, Plus, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import api, { getApiError } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import TaskItem from '../components/TaskItem.jsx';
import TaskModal from '../components/TaskModal.jsx';
import LoadingScreen from '../components/LoadingScreen.jsx';
import EmptyState from '../components/EmptyState.jsx';

const filters = [
    { label: 'All tasks', value: 'all' },
    { label: 'To do', value: 'todo' },
    { label: 'In progress', value: 'in_progress' },
    { label: 'Completed', value: 'completed' },
];

export default function TasksPage() {
    const toast = useToast();
    const [tasks, setTasks] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');
    const [priority, setPriority] = useState('all');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    async function load() {
        setLoading(true);
        try {
            const params = { per_page: 100, page: 1 };
            if (filter !== 'all') params.status = filter;
            if (query.trim()) params.q = query.trim();
            if (priority !== 'all') params.priority = priority;
            const responses = await Promise.all([
                api.get('/tasks', { params }),
                api.get('/schedules', { params: { per_page: 100, page: 1 } }),
            ]);
            setTasks(responses[0].data.data || []);
            setSchedules(responses[1].data.data || []);
        } catch (error) {
            toast(getApiError(error, 'Could not load tasks.'), 'error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const timer = window.setTimeout(load, 220);
        return () => window.clearTimeout(timer);
    }, [filter, query, priority]);

    const counts = useMemo(() => ({
        all: tasks.length,
        todo: tasks.filter(task => task.status === 'todo').length,
        in_progress: tasks.filter(task => task.status === 'in_progress').length,
        completed: tasks.filter(task => task.status === 'completed').length,
    }), [tasks]);

    async function saveTask(payload) {
        try {
            if (editing) await api.patch('/tasks/' + editing.id, payload);
            else await api.post('/tasks', payload);
            toast(editing ? 'Task updated.' : 'Task created.');
            setEditing(null);
            await load();
        } catch (error) {
            throw new Error(getApiError(error));
        }
    }

    async function completeTask(task) {
        try {
            const action = task.status === 'completed' ? 'reopen' : 'complete';
            await api.post('/tasks/' + task.id + '/' + action);
            toast(action === 'reopen' ? 'Task moved back to your list.' : 'Task completed. Nice work!');
            await load();
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    function editTask(task) { setEditing(task); setModalOpen(true); }

    async function deleteTask(task) {
        if (!window.confirm('Delete “' + task.title + '”? This cannot be undone.')) return;
        try {
            await api.delete('/tasks/' + task.id);
            toast('Task deleted.');
            await load();
        } catch (error) {
            toast(getApiError(error), 'error');
        }
    }

    if (loading && tasks.length === 0) return <LoadingScreen />;

    return <div className="page-enter space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="inline-flex items-center gap-2 rounded-full bg-[#eaf2eb] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand"><Sparkles size={12} />Your little wins</div><h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink">One step at a time.</h2><p className="mt-1 text-sm text-muted">Keep the important things moving, at your own pace.</p></div><button onClick={() => { setEditing(null); setModalOpen(true); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-xs font-extrabold text-white shadow-lg shadow-brand/10 hover:bg-brand-dark"><Plus size={16} />New task</button></div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{filters.map(item => <button key={item.value} onClick={() => setFilter(item.value)} className={'rounded-2xl border p-4 text-left transition ' + (filter === item.value ? 'border-brand bg-[#edf4ee] shadow-[0_5px_20px_rgba(40,91,73,.07)]' : 'border-line bg-white hover:border-[#cdddcf]')}><p className="text-[10px] font-bold text-muted">{item.label}</p><p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink">{counts[item.value] ?? 0}</p></button>)}</div>
        <section className="rounded-[24px] border border-line bg-white p-4 sm:p-6"><div className="flex flex-col gap-3 md:flex-row md:items-center"><div className="relative flex-1"><Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a task by name…" className="w-full rounded-xl border border-line bg-canvas py-3 pl-11 pr-4 text-sm outline-none placeholder:text-muted/70 focus:border-brand/40 focus:bg-white" /></div><div className="flex items-center gap-2"><SlidersHorizontal size={15} className="text-muted" /><select value={priority} onChange={e => setPriority(e.target.value)} className="rounded-xl border border-line bg-canvas px-3 py-3 text-xs font-semibold text-ink outline-none focus:border-brand/40"><option value="all">Any priority</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div></div>
            <div className="mt-5 flex items-center justify-between border-b border-line pb-3"><p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted">{filter === 'all' ? 'YOUR TASK LIST' : filters.find(item => item.value === filter)?.label.toUpperCase()}</p><span className="text-[10px] font-bold text-muted">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span></div><div className="mt-4 space-y-2.5">{tasks.map(task => <TaskItem key={task.id} task={task} onComplete={completeTask} onEdit={editTask} onDelete={deleteTask} />)}{tasks.length === 0 && <EmptyState icon={CheckCheck} title="A clear little slate." description="No tasks here right now. Add a task or change your filters." action={<button onClick={() => { setEditing(null); setModalOpen(true); }} className="rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white">Create a task</button>} />}</div>
        </section>
        <TaskModal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} onSave={saveTask} task={editing} schedules={schedules} />
    </div>;
}
