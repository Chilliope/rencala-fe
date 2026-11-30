export function Field({ label, hint, error, children }) {
    return <label className="block space-y-2">
        <span className="flex items-center justify-between text-[9px] font-extrabold uppercase tracking-[.15em] text-muted">{label}{hint && <span className="normal-case tracking-normal text-muted/75">{hint}</span>}</span>
        {children}
        {error && <span className="block text-xs font-medium text-rose-600">{error}</span>}
    </label>;
}

export const inputClass = "w-full rounded-2xl border border-[#e6dfd0] bg-[#f7f3e9] px-4 py-3 text-[12px] text-ink outline-none transition placeholder:text-[#aaa28e] focus:border-[#aaa27e] focus:bg-white focus:ring-4 focus:ring-brand/5";
