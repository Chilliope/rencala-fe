import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { CalendarDays, CheckSquare, ChevronDown, LayoutDashboard, LogOut, Menu, MessageCircle, Search, Sparkles, UserRound, UsersRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Brand from './Brand.jsx';
import MotionLayer from './MotionLayer.jsx';

const navigation = [
    { label: 'Overview', to: '/app', icon: LayoutDashboard, end: true },
    { label: 'My tasks', to: '/app/tasks', icon: CheckSquare },
    { label: 'Calendar', to: '/app/calendar', icon: CalendarDays },
    { label: 'Friends', to: '/app/friends', icon: UsersRound },
    { label: 'Messages', to: '/app/messages', icon: MessageCircle },
    { label: 'Profile', to: '/app/profile', icon: UserRound },
];

const pageMeta = {
    '/app': ['YOUR SPACE', 'Overview', 'A little structure makes room for a lot.'],
    '/app/tasks': ['GET THINGS DONE', 'My tasks', 'Keep your priorities close and your mind clear.'],
    '/app/calendar': ['MAKE TIME FOR IT', 'Calendar', 'See what is coming and make it yours.'],
    '/app/friends': ['YOUR PEOPLE', 'Friends', 'A little company makes the day warmer.'],
    '/app/messages': ['SAY HELLO', 'Messages', 'Conversations with people you have connected with.'],
    '/app/profile': ['YOUR ACCOUNT', 'Profile', 'Your identity and the little details around it.'],
};

function Avatar({ user, size = 'size-10' }) {
    if (user?.avatar_url) return <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" className={size + ' rounded-full border border-white/70 bg-[#e3dac5] object-cover'} />;
    return <div className={size + ' grid place-items-center rounded-full border border-white/70 bg-[#dfd6c0] text-xs font-extrabold text-[#55543e]'}>{(user?.name || 'R').slice(0, 1).toUpperCase()}</div>;
}

function NavigationItems({ close }) {
    return navigation.map(item => {
        const Icon = item.icon;
        return <NavLink key={item.to} to={item.to} end={item.end} onClick={close} className={({ isActive }) => 'group flex items-center gap-3 rounded-2xl px-4 py-3 text-[12px] font-semibold transition-all duration-200 ' + (isActive ? 'bg-[#e7dfcb] text-[#494833] shadow-[0_8px_20px_rgba(27,29,19,.12)]' : 'text-[#ded8c4]/70 hover:bg-white/10 hover:text-[#fffdf7]')}>
            <Icon size={17} strokeWidth={1.9} />{item.label}
        </NavLink>;
    });
}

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

    const isMessagesPage = location.pathname === '/app/messages';

    return <div className={isMessagesPage ? 'h-dvh overflow-hidden bg-transparent' : 'min-h-screen bg-transparent'}>
        <aside className="fixed inset-y-4 left-4 z-40 hidden w-[252px] flex-col rounded-[30px] border border-white/10 bg-[#55543e] px-5 py-6 shadow-[0_24px_65px_rgba(67,61,43,.18)] lg:flex">
            <div className="px-2"><Brand light /></div>
            <div className="mt-10"><p className="mb-3 px-4 text-[9px] font-extrabold uppercase tracking-[.22em] text-[#e5ddc9]/40">Workspace</p><nav className="space-y-1.5"><NavigationItems /></nav></div>
            <div className="mt-auto space-y-4">
                <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-white/[.07] p-4"><div className="absolute -right-5 -top-6 size-20 rounded-full border border-white/10" /><div className="relative flex items-center gap-2 text-[#e4d6ac]"><Sparkles size={14} /><span className="text-[9px] font-extrabold uppercase tracking-[.18em]">A gentle reminder</span></div><p className="relative mt-3 text-[13px] leading-6 text-[#f5f0e4]/80">You don't have to do it all. Just start with one thing.</p></div>
                <button onClick={handleLogout} disabled={loggingOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[12px] font-semibold text-[#eee8d8]/65 transition hover:bg-white/10 hover:text-white disabled:opacity-50"><LogOut size={16} />{loggingOut ? 'Signing out…' : 'Sign out'}</button>
                <Link to="/app/profile" className="flex items-center gap-3 border-t border-white/10 px-2 pt-4"><Avatar user={user} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-[#fffdf7]">{user?.name || 'Rencala user'}</p><p className="truncate text-[10px] text-[#e8e1d1]/50">{user?.email || 'Google account'}</p></div><ChevronDown size={15} className="text-[#e8e1d1]/40" /></Link>
            </div>
        </aside>

        {mobileOpen && <div className="fixed inset-0 z-50 bg-[#39372d]/40 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)}><aside className="flex h-full w-[290px] flex-col rounded-r-[28px] bg-[#55543e] px-5 py-7 shadow-2xl" onClick={event => event.stopPropagation()}><div className="flex items-center justify-between px-2"><Brand light /><button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-white/70"><X size={18} /></button></div><div className="mt-10"><p className="mb-3 px-4 text-[9px] font-bold uppercase tracking-[.2em] text-white/35">Workspace</p><nav className="space-y-1.5"><NavigationItems close={() => setMobileOpen(false)} /></nav></div><button onClick={handleLogout} className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white/65"><LogOut size={17} />Sign out</button></aside></div>}

        <div className={isMessagesPage ? 'flex h-full min-h-0 flex-col lg:pl-[284px]' : 'min-h-screen lg:pl-[284px]'}>
            <header className="sticky top-0 z-30 shrink-0 px-4 pt-4 sm:px-7 lg:px-9"><div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 rounded-[22px] border border-white/80 bg-[#f8f5ec]/85 px-4 py-3 shadow-[0_10px_35px_rgba(77,69,49,.06)] backdrop-blur-xl sm:px-6">
                <div className="flex min-w-0 items-center gap-3"><button onClick={() => setMobileOpen(true)} className="rounded-xl border border-[#e5dece] bg-[#fbf8f0] p-2.5 text-ink shadow-sm lg:hidden" aria-label="Open navigation"><Menu size={18} /></button><div className="min-w-0"><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-brand/75">{meta[0]}</p><h1 className="mt-0.5 truncate font-display text-xl font-extrabold tracking-tight text-ink sm:text-[22px]">{meta[1]}</h1></div></div>
                <div className="flex items-center gap-2 sm:gap-3"><div className="hidden items-center gap-2 rounded-full border border-[#e8e1d2] bg-white/70 px-3.5 py-2 text-[11px] font-semibold text-muted sm:flex"><Search size={13} /><span>Make today count</span></div><Link to="/app/profile" aria-label="Open profile"><Avatar user={user} /></Link></div>
            </div></header>
            <main className={isMessagesPage ? 'mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col overflow-hidden px-4 pb-4 pt-4 sm:px-7 sm:pt-5 lg:px-9' : 'mx-auto max-w-[1440px] px-4 pb-28 pt-7 sm:px-7 sm:pt-9 lg:px-9 lg:pb-12'}>{!isMessagesPage && <div className="mb-6 hidden items-center justify-between px-1 lg:flex"><p className="text-[13px] text-muted">{meta[2]}</p><p className="text-[11px] text-muted">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</p></div>}<MotionLayer key={location.pathname} className={isMessagesPage ? "flex min-h-0 flex-1 flex-col" : ""}><Outlet /></MotionLayer></main>
        </div>
        <nav className={(isMessagesPage ? "hidden " : "") + "fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-[22px] border border-white/80 bg-[#f8f5ec]/95 px-2 py-2 shadow-[0_14px_40px_rgba(77,69,49,.16)] backdrop-blur-xl lg:hidden"}>{navigation.filter(item => ['/app', '/app/tasks', '/app/calendar', '/app/friends', '/app/messages'].includes(item.to)).map(item => { const Icon = item.icon; return <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => 'flex flex-col items-center gap-1 rounded-2xl py-2 text-[9px] font-bold transition ' + (isActive ? 'bg-[#e9e1cf] text-[#5d5d3f]' : 'text-muted')}><Icon size={18} />{item.label}</NavLink>; })}</nav>
    </div>;
}
