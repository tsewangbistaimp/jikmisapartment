import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { setTheme, useTheme, type Theme } from "@/lib/theme";

const OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "system", label: "Same as device", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

/** Light, dark, or the same as the device. */
export function ThemePicker() {
  const theme = useTheme();
  return (
    <div role="group" aria-label="Appearance" className="flex gap-1 rounded-full border border-ink-400/40 p-1">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400",
            theme === value ? "bg-gold-500 text-white" : "hover:text-gold-500"
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}

/** One small button for the desktop menu that goes through the three choices. */
export function ThemeButton() {
  const theme = useTheme();
  const index = OPTIONS.findIndex((o) => o.value === theme);
  const { label, icon: Icon } = OPTIONS[index];
  const next = OPTIONS[(index + 1) % OPTIONS.length];
  return (
    <button
      type="button"
      onClick={() => setTheme(next.value)}
      aria-label={`Appearance: ${label}. Change to ${next.label}`}
      title={`Appearance: ${label}`}
      className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:text-accent-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
