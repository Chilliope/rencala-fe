import { Sparkles } from 'lucide-react';

export default function Brand({ light = false, compact = false }) {
    return (
        <div className="flex items-center gap-3">
            <div className={`grid size-10 place-items-center rounded-2xl ${light ? 'bg-lime text-ink' : 'bg-brand text-white'}`}>
                <Sparkles size={19} strokeWidth={2.3} />
            </div>
            {!compact && (
                <div className="leading-tight">
                    <p className={`font-display text-[19px] font-extrabold tracking-[-0.06em] ${light ? 'text-white' : 'text-ink'}`}>rencala<span className="text-brand">.</span></p>
                    <p className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] ${light ? 'text-white/45' : 'text-muted'}`}>make room for more</p>
                </div>
            )}
        </div>
    );
}
