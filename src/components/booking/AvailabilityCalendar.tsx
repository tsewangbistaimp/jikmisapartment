import * as React from "react";
import { ChevronLeft, ChevronRight, Loader2, Ban, AlertTriangle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { addDaysISO, addMonths, addMonthsISO, formatDate, formatDateLong, formatMonth, monthOf, monthWeeks, todayInNepal } from "@/lib/dates";
import { isNightBooked, stayConflicts } from "@/lib/stay-ranges";
import type { RoomCalendar } from "@/hooks/useRoomCalendar";
import { Button } from "@/components/ui/button";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface AvailabilityCalendarProps {
  calendar: RoomCalendar;
  roomStatus?: string;
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
}

export function AvailabilityCalendar({ calendar, roomStatus, checkIn, checkOut, onChange }: AvailabilityCalendarProps) {
  const { ranges, lastDay, status } = calendar;
  const today = todayInNepal();
  const [month, setMonth] = React.useState(() => monthOf(checkIn || today));
  const [message, setMessage] = React.useState<string | null>(null);
  // The one day the Tab key stops on. Arrow keys move it.
  const [cursor, setCursor] = React.useState(checkIn || today);
  const moveFocus = React.useRef(false);
  const gridRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${cursor}"]`)?.focus();
  }, [cursor, month]);

  if (roomStatus === "maintenance") {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl bg-slate-50 py-10 text-center">
        <Ban className="h-5 w-5 text-slate-500" />
        <p className="text-sm font-medium text-slate-600">This room is temporarily unavailable (under maintenance).</p>
        <p className="text-xs text-slate-500">Please choose another room.</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-xl bg-red-50 px-4 py-10 text-center">
        <AlertTriangle className="h-5 w-5 text-red-600" />
        <p className="text-sm font-medium text-red-700">We could not load the booked days, so we cannot show which days are free.</p>
        <Button type="button" size="sm" variant="outline" onClick={calendar.reload}>
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }

  const choosingCheckOut = !!checkIn && !checkOut;

  function dayState(day: string) {
    const outside = day < today || (!!lastDay && day > lastDay);
    const booked = isNightBooked(day, ranges);
    // The day another guest arrives is still a good day to leave.
    const canLeave = choosingCheckOut && day > checkIn && !stayConflicts(checkIn, day, ranges);
    const canArrive = !booked && day !== lastDay;
    return { outside, booked, canLeave, usable: status === "ready" && !outside && (canLeave || canArrive) };
  }

  function choose(day: string) {
    setCursor(day);
    const state = dayState(day);
    if (!state.usable) {
      if (state.booked) setMessage("This day is already booked. Please choose another day.");
      return;
    }
    setMessage(null);
    if (!choosingCheckOut || day <= checkIn) {
      onChange(day, "");
    } else if (state.canLeave) {
      onChange(checkIn, day);
    } else {
      setMessage("Another guest has booked a night inside these dates. Choose an earlier check-out, or clear the dates and start again.");
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const targets: Record<string, () => string> = {
      ArrowLeft: () => addDaysISO(cursor, -1),
      ArrowRight: () => addDaysISO(cursor, 1),
      ArrowUp: () => addDaysISO(cursor, -7),
      ArrowDown: () => addDaysISO(cursor, 7),
      PageUp: () => addMonthsISO(cursor, -1),
      PageDown: () => addMonthsISO(cursor, 1),
    };
    const target = targets[e.key]?.();
    if (!target) return;
    e.preventDefault();
    const day = target < today ? today : lastDay && target > lastDay ? lastDay : target;
    moveFocus.current = true;
    setCursor(day);
    setMonth(monthOf(day));
  }

  function showMonth(next: string) {
    setMonth(next);
    setCursor(next === monthOf(today) ? today : `${next}-01`);
  }

  function describe(day: string, state: ReturnType<typeof dayState>) {
    const notes = [formatDateLong(day)];
    if (day === checkIn) notes.push("your check-in");
    else if (day === checkOut) notes.push("your check-out");
    else if (day < today) notes.push("past day");
    else if (state.outside) notes.push("not open for booking yet");
    else if (state.booked) notes.push(state.canLeave ? "check-out only" : "booked");
    else notes.push("free");
    return notes.join(", ");
  }

  const navButton =
    "flex h-11 w-11 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => showMonth(addMonths(month, -1))} disabled={month <= monthOf(today)} aria-label="Previous month" className={navButton}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-sm font-semibold text-ink-900" aria-live="polite">
          {formatMonth(month)}
        </p>
        <button type="button" onClick={() => showMonth(addMonths(month, 1))} disabled={!lastDay || month >= monthOf(lastDay)} aria-label="Next month" className={navButton}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="relative mt-3">
        {status === "loading" && (
          <div role="status" className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-xl bg-surface/80 text-xs font-medium text-slate-600">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading booked days…
          </div>
        )}

        <div ref={gridRef} role="grid" aria-label={`Choose your dates, ${formatMonth(month)}`} onKeyDown={onKeyDown}>
          <div role="row" className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {WEEKDAYS.map((name) => (
              <div key={name} role="columnheader" aria-label={name}>
                {name.slice(0, 2)}
              </div>
            ))}
          </div>

          {monthWeeks(month).map((week, w) => (
            <div key={w} role="row" className="mt-1 grid grid-cols-7">
              {week.map((day, i) => {
                if (!day) return <div key={i} role="gridcell" />;
                const state = dayState(day);
                const chosen = day === checkIn || day === checkOut;
                const inStay = !!checkIn && !!checkOut && day > checkIn && day < checkOut;
                return (
                  <div key={day} role="gridcell" aria-selected={chosen || inStay} className="flex justify-center py-0.5">
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === cursor ? 0 : -1}
                      aria-disabled={!state.usable}
                      aria-label={describe(day, state)}
                      aria-current={day === today ? "date" : undefined}
                      onClick={() => choose(day)}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500",
                        state.outside && "cursor-not-allowed text-slate-300",
                        !state.outside && state.booked && !state.canLeave && "cursor-not-allowed bg-red-50 text-red-600 line-through",
                        !state.outside && state.booked && state.canLeave && "border border-dashed border-red-400 text-ink-700 hover:bg-gold-50",
                        !state.outside && !state.booked && "text-ink-700 hover:bg-gold-50",
                        inStay && "rounded-none bg-gold-100 text-ink-800",
                        chosen && "border-0 bg-gold-500 font-semibold text-white no-underline hover:bg-gold-500"
                      )}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" /> Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-dashed border-red-400" /> Check-out only
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> Not open
        </span>
      </div>

      {calendar.refreshFailed && (
        <p role="status" className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-amber-700">
          We could not check for new bookings just now.
          <button type="button" onClick={calendar.reload} className="underline underline-offset-2">
            Try again
          </button>
        </p>
      )}

      <div aria-live="polite">
        {message && <p className="mt-2 text-xs font-medium text-red-600">{message}</p>}
        <p className="mt-3 text-xs text-slate-500">
          {!checkIn
            ? "Tap a day to choose your check-in."
            : !checkOut
              ? `Check-in ${formatDate(checkIn)}. Now tap your check-out day.`
              : `Check-in ${formatDate(checkIn)} → Check-out ${formatDate(checkOut)}`}
          {checkIn && (
            <button
              type="button"
              onClick={() => {
                setMessage(null);
                onChange("", "");
              }}
              className="ml-2 font-medium text-accent-700 underline underline-offset-2"
            >
              Clear dates
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
