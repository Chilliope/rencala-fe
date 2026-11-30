import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import MotionLayer from '../components/MotionLayer.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');

function GoogleMark() {
    return <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-white font-display text-[17px] font-extrabold text-[#4285F4] shadow-sm">G</span>;
}

export default function RegisterPage() {
    function createAccount() {
        window.location.assign(API_URL + '/auth/google');
    }

    return <MotionLayer><div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[.9fr_1.1fr]">
        <section className="relative hidden overflow-hidden bg-[#55543e] px-12 py-12 text-white lg:flex lg:flex-col xl:px-20">
            <div className="absolute -bottom-32 -right-28 size-[520px] rounded-full border border-white/10" />
            <div className="absolute bottom-16 right-10 size-[330px] rounded-full border border-white/10" />
            <Brand light />
            <div className="relative z-10 mt-auto max-w-lg pb-16"><p className="mb-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#e2d3aa]">A fresh page</p><h1 className="font-display text-5xl font-extrabold leading-[1.1] tracking-[-0.055em] xl:text-6xl">Your next chapter<br />starts <span className="text-[#e2d3aa]">with a plan.</span></h1><p className="mt-7 max-w-md text-base leading-8 text-white/60">Collect the little things that make your days feel like yours. One list, one calendar, one clear mind.</p></div>
            <p className="relative z-10 text-[10px] font-semibold tracking-wide text-white/30">© {new Date().getFullYear()} Rencala.</p>
        </section>
        <section className="flex min-h-screen items-center justify-center px-6 py-12"><div className="w-full max-w-[420px] page-enter">
            <div className="mb-10 lg:hidden"><Brand /></div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#777650]">START SOMETHING GOOD</p>
            <h2 className="mt-3 font-display text-[34px] font-extrabold tracking-[-0.055em] text-ink">Create your space.</h2>
            <p className="mt-3 text-sm leading-6 text-muted">Your Google account becomes your Rencala identity. Your first successful authorization creates your account automatically.</p>
            <button onClick={createAccount} className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl border border-[#e3ddcf] bg-[#fffdf8] px-5 py-4 text-sm font-extrabold text-[#38362d] shadow-lg transition hover:-translate-y-1 hover:bg-white"><GoogleMark />Sign up with Google<ArrowUpRight size={16} className="ml-auto text-[#aaa28e]" /></button>
            <p className="mt-8 text-center text-sm text-muted">Already have an account? <Link to="/login" className="font-extrabold text-[#777650] hover:underline">Sign in</Link></p>
        </div></section>
    </div></MotionLayer>;
}
