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
    <div role="group" aria-label="Appearance" className="flex gap-1 rounded-full bg-soft p-1 in-[footer]:bg-white/10">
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
            theme === value ? "bg-gold-500 text-white" : "hover:text-accent-600 in-[footer]:hover:text-white"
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
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
