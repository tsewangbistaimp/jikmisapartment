import { cn } from "@/lib/utils";

/** One choice in a row of filters. */
export function FilterButton({ active, ...props }: { active: boolean } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "h-11 rounded-full border px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400",
        active ? "border-gold-500 bg-gold-500 text-white" : "border-ink-200 bg-surface text-ink-800 hover:bg-ink-50"
      )}
      {...props}
    />
  );
}
