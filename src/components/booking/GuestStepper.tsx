import { Minus, Plus } from "lucide-react";

const buttonClass =
  "flex h-12 w-12 items-center justify-center rounded-full bg-soft text-ink-900 transition hover:bg-ink-100 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 disabled:opacity-40";

export function GuestStepper({ value, max, onChange }: { value: number; max?: number; onChange: (value: number) => void }) {
  return (
    <div role="group" aria-label="Number of guests" className="soft-card flex items-center justify-between gap-4 rounded-2xl p-3">
      <button type="button" aria-label="One guest less" disabled={value <= 1} onClick={() => onChange(value - 1)} className={buttonClass}>
        <Minus className="h-5 w-5" />
      </button>
      <output aria-live="polite" className="min-w-20 text-center text-[21px] font-bold tracking-[-0.02em] text-ink-900">
        {value} {value === 1 ? "guest" : "guests"}
      </output>
      <button type="button" aria-label="One guest more" disabled={max !== undefined && value >= max} onClick={() => onChange(value + 1)} className={buttonClass}>
        <Plus className="h-5 w-5" />
      </button>
    </div>
  );
}
