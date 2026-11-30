import { useState } from 'react';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import MotionLayer from '../components/MotionLayer.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');

function GoogleMark() {
    return <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-white font-display text-[17px] font-extrabold text-[#4285F4] shadow-sm">G</span>;
}

export default function LoginPage() {
    const [loading, setLoading] = useState(false);

    function continueWithGoogle() {
        setLoading(true);
        window.location.assign(API_URL + '/auth/google');
    }

    return <MotionLayer><div className="min-h-screen bg-[#eee9dc] lg:grid lg:grid-cols-[1.04fr_.96fr]">
        <section className="relative hidden min-h-screen overflow-hidden bg-[#55543e] px-12 py-12 text-white lg:flex lg:flex-col xl:px-20">
            <div className="absolute -right-32 top-20 size-[520px] rounded-full border border-white/10" />
            <div className="absolute -right-12 top-40 size-[360px] rounded-full border border-white/10" />
            <div className="absolute -bottom-32 -left-20 size-[420px] rounded-full bg-[#74704d]/40 blur-2xl" />
            <Brand light />
            <div className="relative z-10 mt-auto max-w-xl pb-16">
                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#e2d3aa]"><span className="size-1.5 rounded-full bg-[#d8c99e]" /> A calmer way to plan</div>
                <h1 className="font-display text-5xl font-extrabold leading-[1.08] tracking-[-0.055em] xl:text-6xl">Make room for<br /><span className="text-[#e2d3aa]">what matters.</span></h1>
                <p className="mt-7 max-w-md text-base leading-8 text-white/60">Your days have a lot to hold. Give every idea, task, and little plan a place to belong.</p>
                <div className="mt-12 flex items-center gap-3 text-xs font-semibold text-white/45"><div className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/10 text-[#e2d3aa]"><ShieldCheck size={17} /></div>One Google account. One personal space.</div>
            </div>
            <p className="relative z-10 text-[10px] font-semibold tracking-wide text-white/30">© {new Date().getFullYear()} Rencala. Your time, your rhythm.</p>
        </section>
        <section className="flex min-h-screen items-center justify-center px-6 py-12">
            <div className="w-full max-w-[420px] page-enter">
                <div className="mb-12 lg:hidden"><Brand /></div>
                <div className="mb-9">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777650]">WELCOME TO RENCALA</p>
                    <h2 className="mt-3 font-display text-[35px] font-extrabold tracking-[-0.06em] text-ink">Your days, in rhythm.</h2>
                    <p className="mt-3 text-sm leading-6 text-muted">Continue with Google to create your account or sign in to your existing space.</p>
                </div>
                <button onClick={continueWithGoogle} disabled={loading} className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#e3ddcf] bg-[#fffdf8] px-5 py-4 text-sm font-extrabold text-[#38362d] shadow-[0_14px_32px_rgba(36,35,31,.08)] transition hover:-translate-y-1 hover:bg-white disabled:opacity-60">
                    <GoogleMark />{loading ? 'Opening Google…' : 'Continue with Google'}<ArrowUpRight size={16} className="ml-auto text-[#aaa28e]" />
                </button>
                <div className="mt-6 rounded-2xl border border-[#e2dac8] bg-white/55 p-4">
                    <div className="flex items-start gap-3"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#777650]" /><p className="text-[11px] leading-5 text-muted">Google is used for sign-in and your primary profile photo. You can optionally connect GitHub later from Profile.</p></div>
                </div>
                <p className="mt-8 text-center text-[11px] text-muted">New to Rencala? <Link to="/register" className="font-extrabold text-[#777650] hover:underline">Create an account with Google</Link></p>
                <p className="mt-12 text-center text-[10px] font-semibold text-[#aaa28e]">By continuing, you authorize Rencala to read your basic Google profile and email address.</p>
            </div>
        </section>
    </div></MotionLayer>;
}
