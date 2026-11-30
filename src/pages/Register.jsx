import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import Brand from '../components/Brand.jsx';
import MotionLayer from '../components/MotionLayer.jsx';
import { Field, inputClass } from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getApiError } from '../lib/api.js';

export default function RegisterPage() {
    const { register } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        setError('');
        if (form.password !== form.confirmPassword) {
            setError('Those passwords do not match yet.');
            return;
        }
        if (new TextEncoder().encode(form.password).length < 12) {
            setError('Use at least 12 characters for your password.');
            return;
        }
        setLoading(true);
        try {
            await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
            toast('Your space is ready. Welcome to Rencala!');
            navigate('/app', { replace: true });
        } catch (requestError) {
            setError(getApiError(requestError, 'We could not create your account.'));
        } finally {
            setLoading(false);
        }
    }

    return <MotionLayer><div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[.9fr_1.1fr]">
        <section className="relative hidden overflow-hidden bg-[#55543e] px-12 py-12 text-white lg:flex lg:flex-col xl:px-20"><div className="absolute -bottom-32 -right-28 size-[520px] rounded-full border border-white/10" /><div className="absolute bottom-16 right-10 size-[330px] rounded-full border border-white/10" /><Brand light /><div className="relative z-10 mt-auto max-w-lg pb-16"><p className="mb-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#e2d3aa]">A fresh page</p><h1 className="font-display text-5xl font-extrabold leading-[1.1] tracking-[-0.055em] xl:text-6xl">Your next chapter<br />starts <span className="text-[#e2d3aa]">with a plan.</span></h1><p className="mt-7 max-w-md text-base leading-8 text-white/60">Collect the little things that make your days feel like yours. One list, one calendar, one clear mind.</p></div><p className="relative z-10 text-[10px] font-semibold tracking-wide text-white/30">© {new Date().getFullYear()} Rencala.</p></section>
        <section className="flex min-h-screen items-center justify-center px-6 py-12"><div className="w-full max-w-[440px] page-enter"><div className="mb-10 lg:hidden"><Brand /></div><div className="mb-8"><p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777650]">START SOMETHING GOOD</p><h2 className="mt-3 font-display text-[34px] font-extrabold tracking-[-0.055em] text-ink">Create your space.</h2><p className="mt-2 text-sm leading-6 text-muted">A few details, then you're on your way.</p></div>
            <form onSubmit={submit} className="space-y-4"><Field label="Your name"><div className="relative"><UserRound size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input autoComplete="name" maxLength={100} required value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} placeholder="How should we call you?" className={inputClass + ' pl-11'} /></div></Field><Field label="Email address"><div className="relative"><Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input type="email" autoComplete="email" required value={form.email} onChange={e => setForm(v => ({ ...v, email: e.target.value }))} placeholder="you@example.com" className={inputClass + ' pl-11'} /></div></Field><Field label="Password" hint="12 characters minimum"><div className="relative"><LockKeyhole size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={12} required value={form.password} onChange={e => setForm(v => ({ ...v, password: e.target.value }))} placeholder="Create a strong password" className={inputClass + ' px-11'} /><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-ink" aria-label="Toggle password visibility">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></Field><Field label="Confirm password"><input type="password" autoComplete="new-password" minLength={12} required value={form.confirmPassword} onChange={e => setForm(v => ({ ...v, confirmPassword: e.target.value }))} placeholder="Enter it one more time" className={inputClass} /></Field>
                {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}<button disabled={loading} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#777650] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand/15 transition hover:-translate-y-0.5 hover:bg-[#777650]-dark disabled:opacity-50">{loading ? 'Creating your space…' : 'Create account'}<ArrowRight size={16} /></button></form>
            <p className="mt-7 text-center text-sm text-muted">Already have a space? <Link to="/login" className="font-extrabold text-[#777650] hover:underline">Sign in</Link></p></div></section>
    </div></MotionLayer>;
}
