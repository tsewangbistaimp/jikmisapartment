import * as React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label ref={ref} className={cn("mb-1.5 block text-sm font-medium text-ink-800", className)} {...props} />
  )
);
Label.displayName = "Label";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { error?: string }>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        // text-base (16px) on mobile prevents iOS Safari from auto-zooming
        // the page when an input is focused; sm:text-sm keeps it compact on
        // larger screens.
        "h-12 w-full rounded-xl border bg-surface px-4 text-base text-ink-900 outline-none transition-colors placeholder:text-slate-400 sm:text-sm",
        "focus:border-gold-400 focus:ring-2 focus:ring-gold-100",
        error ? "border-red-300" : "border-slate-200",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }>(
  ({ className, error, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-xl border bg-surface px-4 py-3 text-base text-ink-900 outline-none transition-colors placeholder:text-slate-400 sm:text-sm",
        "focus:border-gold-400 focus:ring-2 focus:ring-gold-100",
        error ? "border-red-300" : "border-slate-200",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "h-12 w-full rounded-xl border border-slate-200 bg-surface px-4 text-base text-ink-900 outline-none transition-colors sm:text-sm",
        "focus:border-gold-400 focus:ring-2 focus:ring-gold-100",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";

export function FieldError({ message, id }: { message?: string; id?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}
