import * as React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label ref={ref} className={cn("type-small mb-1.5 block font-semibold text-ink-900", className)} {...props} />
  )
);
Label.displayName = "Label";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { error?: string }>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        // text-base (16px) on mobile prevents iOS Safari from auto-zooming
        // the page when an input is focused.
        "h-14 w-full rounded-2xl border bg-surface px-5 text-base text-ink-900 outline-none transition-colors placeholder:text-slate-400",
        "focus:border-accent-600 focus:inset-ring-1 focus:inset-ring-accent-600 aria-[invalid=true]:border-red-600",
        error ? "border-red-600" : "border-control",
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
        "w-full rounded-2xl border bg-surface px-5 py-4 text-base text-ink-900 outline-none transition-colors placeholder:text-slate-400",
        "focus:border-accent-600 focus:inset-ring-1 focus:inset-ring-accent-600 aria-[invalid=true]:border-red-600",
        error ? "border-red-600" : "border-control",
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
        "h-14 w-full text-ellipsis rounded-2xl border border-control bg-surface pl-5 pr-3 text-base text-ink-900 outline-none transition-colors",
        "focus:border-accent-600 focus:inset-ring-1 focus:inset-ring-accent-600 aria-[invalid=true]:border-red-600",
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
    <p id={id} role="alert" className="type-small mt-1.5 font-medium text-red-600">
      {message}
    </p>
  );
}
