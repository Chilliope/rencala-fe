export function Field({ label, hint, error, children }) {
    return (
        <label className="block space-y-2">
            <span className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                {label}
                {hint && <span className="normal-case tracking-normal text-muted/75">{hint}</span>}
            </span>
            {children}
            {error && <span className="block text-xs font-medium text-rose-600">{error}</span>}
        </label>
    );
}

export const inputClass = "w-full rounded-xl border border-line bg-[#fbfcfb] px-4 py-3 text-sm text-ink outline-none transition placeholder:text-[#a5aea8] focus:border-brand/50 focus:bg-white focus:ring-4 focus:ring-brand/5";
