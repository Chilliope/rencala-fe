import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, CheckSquare, ChevronDown, LayoutDashboard, LogOut, Menu, Search, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Brand from './Brand.jsx';

const navigation = [
    { label: 'Overview', to: '/app', icon: LayoutDashboard, end: true },
    { label: 'My tasks', to: '/app/tasks', icon: CheckSquare },
    { label: 'Calendar', to: '/app/calendar', icon: CalendarDays },
];

const pageMeta = {
    '/app': ['YOUR SPACE', 'Overview', 'A little structure makes room for a lot.'],
    '/app/tasks': ['GET THINGS DONE', 'My tasks', 'Keep your priorities close and your mind clear.'],
    '/app/calendar': ['MAKE TIME FOR IT', 'Calendar', 'See what is coming and make it yours.'],
};

export default function MainLayout() {
    const { user, logout } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const meta = pageMeta[location.pathname] || pageMeta['/app'];

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await logout();
            navigate('/login', { replace: true });
        } catch {
            toast('Your session was cleared locally. Please sign in again.', 'info');
            navigate('/login', { replace: true });
        } finally {
            setLoggingOut(false);
        }
    }

    function NavItems() {
        return navigation.map(item => {
            const Icon = item.icon;
            return <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileOpen(false)} className={({ isActive }) => 'flex items-center gap-3 rounded-2xl px-4 py-3 text-[13px] font-semibold transition ' + (isActive ? 'bg-brand text-white shadow-lg shadow-brand/15' : 'text-[#aebbb3] hover:bg-white/8 hover:text-white')}>
                <Icon size={18} strokeWidth={1.9} />{item.label}
            </NavLink>;
        });
    }

    return <div className="min-h-screen bg-canvas">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[258px] flex-col bg-[#172b23] px-5 py-7 lg:flex">
            <div className="px-2"><Brand light /></div>
            <div className="mt-12"><p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Workspace</p><nav className="space-y-1.5"><NavItems /></nav></div>
            <div className="mt-auto space-y-5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"><div className="flex items-center gap-2 text-lime"><Sparkles size={15} /><span className="text-[10px] font-bold uppercase tracking-[0.17em]">A gentle reminder</span></div><p className="mt-3 text-sm leading-6 text-white/75">You don't have to do it all. Just start with one thing.</p></div>
                <button onClick={handleLogout} disabled={loggingOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13px] font-semibold text-white/55 transition hover:bg-white/8 hover:text-white disabled:opacity-50"><LogOut size={17} />{loggingOut ? 'Signing out…' : 'Sign out'}</button>
                <div className="flex items-center gap-3 border-t border-white/10 px-2 pt-5"><div className="grid size-10 shrink-0 place-items-center rounded-full bg-lime text-xs font-extrabold text-ink">{(user?.name || 'R').slice(0, 1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-white">{user?.name || 'Rencala user'}</p><p className="truncate text-xs text-white/40">{user?.email}</p></div><ChevronDown size={15} className="text-white/35" /></div>
            </div>
        </aside>

        {mobileOpen && <div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="flex h-full w-[290px] flex-col bg-[#172b23] px-5 py-7" onClick={event => event.stopPropagation()}><div className="flex items-center justify-between px-2"><Brand light /><button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-white/70"><X size={18} /></button></div><div className="mt-10"><p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Workspace</p><nav className="space-y-1.5"><NavItems /></nav></div><button onClick={handleLogout} className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white/65"><LogOut size={17} />Sign out</button></aside></div>}

        <div className="min-h-screen lg:pl-[258px]">
            <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/90 px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-10"><div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4"><div className="flex min-w-0 items-center gap-3"><button onClick={() => setMobileOpen(true)} className="rounded-xl border border-line bg-white p-2.5 text-ink lg:hidden" aria-label="Open navigation"><Menu size={18} /></button><div className="min-w-0"><p className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-brand/70">{meta[0]}</p><h1 className="mt-0.5 truncate font-display text-xl font-extrabold tracking-tight text-ink sm:text-[22px]">{meta[1]}</h1></div></div><div className="flex items-center gap-2 sm:gap-3"><div className="hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-xs font-medium text-muted sm:flex"><Search size={14} /><span>Make today count</span></div><div className="grid size-10 place-items-center rounded-full border border-[#dfe8df] bg-[#e9f0e8] text-xs font-extrabold text-brand">{(user?.name || 'R').slice(0, 1).toUpperCase()}</div></div></div></header>
            <main className="mx-auto max-w-[1440px] px-5 pb-28 pt-7 sm:px-8 sm:pt-9 lg:px-10 lg:pb-12"><div className="mb-7 hidden items-center justify-between lg:flex"><p className="text-sm text-muted">{meta[2]}</p><p className="text-xs font-semibold text-muted">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</p></div><Outlet /></main>
        </div>
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-white/95 px-4 py-2.5 backdrop-blur-xl lg:hidden">{navigation.map(item => { const Icon = item.icon; return <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => 'flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-bold ' + (isActive ? 'text-brand' : 'text-muted')}><Icon size={20} />{item.label}</NavLink>; })}</nav>
    </div>;
}
