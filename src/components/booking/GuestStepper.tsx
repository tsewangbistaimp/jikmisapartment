import { Minus, Plus } from "lucide-react";

const buttonClass =
  "flex h-11 w-11 items-center justify-center rounded-full border border-ink-200 text-ink-800 transition-colors hover:bg-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 disabled:opacity-40";

export function GuestStepper({ value, max, onChange }: { value: number; max?: number; onChange: (value: number) => void }) {
  return (
    <div role="group" aria-label="Number of guests" className="flex items-center gap-4">
      <button type="button" aria-label="One guest less" disabled={value <= 1} onClick={() => onChange(value - 1)} className={buttonClass}>
        <Minus className="h-4 w-4" />
      </button>
      <output aria-live="polite" className="min-w-20 text-center text-sm font-semibold text-ink-900">
        {value} {value === 1 ? "guest" : "guests"}
      </output>
      <button type="button" aria-label="One guest more" disabled={max !== undefined && value >= max} onClick={() => onChange(value + 1)} className={buttonClass}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
