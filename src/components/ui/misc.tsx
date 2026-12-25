import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-soft", className)} />;
}

export function RoomCardSkeleton() {
  return (
    <div className="soft-card rounded-3xl p-2.5">
      <Skeleton className="h-50 w-full rounded-2xl" />
      <div className="space-y-3 px-1.5 pb-1.5 pt-4">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-13 w-full rounded-full" />
      </div>
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin text-accent-600", className)} />;
}

export function PageSpinner() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="px-4 py-10 text-center">
      <p className="text-lg font-bold tracking-[-0.01em] text-ink-900">{title}</p>
      {description && <p className="type-body mt-2 text-slate-500">{description}</p>}
    </div>
  );
}
