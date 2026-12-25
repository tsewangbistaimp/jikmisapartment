import { cn } from "@/lib/utils";

/** One choice in a row of filters. */
export function FilterButton({ active, ...props }: { active: boolean } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "h-11 shrink-0 whitespace-nowrap rounded-full border px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400",
        active ? "border-gold-500 bg-gold-500 text-white" : "border-transparent bg-surface text-ink-900 hover:bg-ink-100 dark:border-line"
      )}
      {...props}
    />
  );
}
