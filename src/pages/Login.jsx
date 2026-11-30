import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import Brand from '../components/Brand.jsx';
import MotionLayer from '../components/MotionLayer.jsx';
import { Field, inputClass } from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getApiError } from '../lib/api.js';

export default function LoginPage() {
    const { login } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login({ email: form.email.trim(), password: form.password });
            toast('Welcome back. Good to have you here.');
            navigate(location.state?.from || '/app', { replace: true });
        } catch (requestError) {
            setError(getApiError(requestError, 'We could not sign you in.'));
        } finally {
            setLoading(false);
        }
    }

    return <MotionLayer><div className="min-h-screen bg-[#eee9dc] lg:grid lg:grid-cols-[1.04fr_.96fr]">
        <section className="relative hidden min-h-screen overflow-hidden bg-[#55543e] px-12 py-12 text-white lg:flex lg:flex-col xl:px-20"><div className="absolute -right-32 top-20 size-[520px] rounded-full border border-white/10" /><div className="absolute -right-12 top-40 size-[360px] rounded-full border border-white/10" /><div className="absolute -bottom-32 -left-20 size-[420px] rounded-full bg-[#74704d]/40 blur-2xl" /><Brand light /><div className="relative z-10 mt-auto max-w-xl pb-16"><div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#e2d3aa]"><span className="size-1.5 rounded-full bg-[#d8c99e]" /> A calmer way to plan</div><h1 className="font-display text-5xl font-extrabold leading-[1.08] tracking-[-0.055em] xl:text-6xl">Make room for<br /><span className="text-[#e2d3aa]">what matters.</span></h1><p className="mt-7 max-w-md text-base leading-8 text-white/60">Your days have a lot to hold. Give every idea, task, and little plan a place to belong.</p><div className="mt-12 flex items-center gap-3 text-xs font-semibold text-white/45"><div className="flex -space-x-2"><span className="grid size-8 place-items-center rounded-full border-2 border-[#55543e] bg-[#dbe6cf] text-[10px] text-[#777650]">R</span><span className="grid size-8 place-items-center rounded-full border-2 border-[#55543e] bg-[#e9d6bd] text-[10px] text-[#777650]">✦</span><span className="grid size-8 place-items-center rounded-full border-2 border-[#55543e] bg-[#c6d9d0] text-[10px] text-[#777650]">✓</span></div>A little more clarity, every day.</div></div><p className="relative z-10 text-[10px] font-semibold tracking-wide text-white/30">© {new Date().getFullYear()} Rencala. Your time, your rhythm.</p></section>
        <section className="flex min-h-screen items-center justify-center px-6 py-12"><div className="w-full max-w-[420px] page-enter"><div className="mb-12 lg:hidden"><Brand /></div><div className="mb-9"><p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777650]">WELCOME BACK</p><h2 className="mt-3 font-display text-[34px] font-extrabold tracking-[-0.055em] text-ink">Good to see you.</h2><p className="mt-2 text-sm leading-6 text-muted">Pick up where you left off. Your plans are right here.</p></div>
            <form onSubmit={submit} className="space-y-5"><Field label="Email address"><div className="relative"><Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input type="email" autoComplete="email" required value={form.email} onChange={e => setForm(v => ({ ...v, email: e.target.value }))} placeholder="you@example.com" className={inputClass + ' pl-11'} /></div></Field><Field label="Password"><div className="relative"><LockKeyhole size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={form.password} onChange={e => setForm(v => ({ ...v, password: e.target.value }))} placeholder="Your password" className={inputClass + ' px-11'} /><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-ink" aria-label="Toggle password visibility">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></Field>
                {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}<button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#777650] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand/15 transition hover:-translate-y-0.5 hover:bg-[#777650]-dark disabled:opacity-50">{loading ? 'Signing you in…' : 'Sign in'}<ArrowRight size={16} /></button></form>
            <p className="mt-8 text-center text-sm text-muted">New to Rencala? <Link to="/register" className="font-extrabold text-[#777650] hover:underline">Create an account</Link></p><div className="mt-12 flex items-center justify-center gap-2 text-[10px] font-semibold text-[#aab4ad]"><LockKeyhole size={12} /> Your plans stay yours.</div></div></section>
    </div></MotionLayer>;
}
