/// <reference types="node" />
import * as React from "react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AvailabilityCalendar } from "@/components/booking/AvailabilityCalendar";
import type { RoomCalendar } from "@/hooks/useRoomCalendar";
import { addDaysISO, addMonthsISO, formatDate, isDayISO, monthWeeks, nightsBetween, todayInNepal } from "@/lib/dates";
import { stayConflicts } from "@/lib/stay-ranges";

// Each time zone with its getTimezoneOffset() in December.
const ZONES: [string, number][] = [
  ["Asia/Kathmandu", -345],
  ["UTC", 0],
  ["America/New_York", 300],
  ["Australia/Sydney", -660],
];
const originalZone = process.env.TZ;

function calendarWith(part: Partial<RoomCalendar> = {}): RoomCalendar {
  return { status: "ready", ranges: [], lastDay: "2027-12-20", refreshFailed: false, reload: () => {}, ...part };
}

/** The calendar with the chosen dates kept, and shown so a test can read them. */
function Harness({ calendar }: { calendar: RoomCalendar }) {
  const [stay, setStay] = React.useState({ checkIn: "", checkOut: "" });
  return (
    <>
      <AvailabilityCalendar calendar={calendar} {...stay} onChange={(checkIn, checkOut) => setStay({ checkIn, checkOut })} />
      <p data-testid="stay">{`${stay.checkIn}>${stay.checkOut}`}</p>
    </>
  );
}

const day = (name: RegExp) => screen.getByRole("button", { name });
const nextMonth = () => fireEvent.click(screen.getByRole("button", { name: "Next month" }));
const stay = () => screen.getByTestId("stay").textContent;

afterAll(() => {
  process.env.TZ = originalZone;
});

describe.each(ZONES)("a visitor in %s", (zone, offset) => {
  beforeEach(() => {
    process.env.TZ = zone;
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-20T06:00:00Z") });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("really runs in that time zone", () => {
    expect(new Date().getTimezoneOffset()).toBe(offset);
  });

  it("saves 10 January when 10 January is tapped", () => {
    render(<Harness calendar={calendarWith()} />);
    nextMonth();
    fireEvent.click(day(/10 January 2027/));
    expect(stay()).toBe("2027-01-10>");
    fireEvent.click(day(/13 January 2027/));
    expect(stay()).toBe("2027-01-10>2027-01-13");
    expect(screen.getByText(/Check-out 13 Jan 2027 · 3 nights/)).toBeTruthy();
  });

  it("writes one night without an s", () => {
    render(<Harness calendar={calendarWith()} />);
    fireEvent.click(day(/28 December 2026/));
    fireEvent.click(day(/29 December 2026/));
    expect(screen.getByText(/Check-out 29 Dec 2026 · 1 night(?!s)/)).toBeTruthy();
  });

  it("shows booked days on the right days, and check-out on another guest's arrival day", () => {
    render(<Harness calendar={calendarWith({ ranges: [{ start: "2027-01-10", end: "2027-01-12" }] })} />);
    nextMonth();
    expect(day(/ 9 January 2027/).getAttribute("aria-disabled")).toBe("false");
    expect(day(/10 January 2027, booked/).getAttribute("aria-disabled")).toBe("true");
    expect(day(/11 January 2027, booked/).getAttribute("aria-disabled")).toBe("true");
    expect(day(/12 January 2027, free/).getAttribute("aria-disabled")).toBe("false");

    fireEvent.click(day(/10 January 2027/));
    expect(stay()).toBe(">"); // cannot arrive on a booked night
    fireEvent.click(day(/ 8 January 2027/));
    expect(day(/10 January 2027, check-out only/).getAttribute("aria-disabled")).toBe("false");
    fireEvent.click(day(/10 January 2027/));
    expect(stay()).toBe("2027-01-08>2027-01-10");
  });

  it("checks the whole stay, also into another month", () => {
    render(<Harness calendar={calendarWith({ ranges: [{ start: "2026-12-30", end: "2027-01-02" }] })} />);
    fireEvent.click(day(/28 December 2026/));
    nextMonth();
    fireEvent.click(day(/ 5 January 2027/));
    expect(stay()).toBe("2026-12-28>");
    expect(screen.getByText(/Another guest has booked a night inside these dates/)).toBeTruthy();
  });

  it("takes today from Nepal", () => {
    expect(todayInNepal(new Date("2026-12-31T18:14:59Z"))).toBe("2026-12-31");
    expect(todayInNepal(new Date("2026-12-31T18:15:00Z"))).toBe("2027-01-01");
    // 2:00 AM on 1 January in Nepal
    expect(todayInNepal(new Date("2026-12-31T20:15:00Z"))).toBe("2027-01-01");
  });

  it("adds days, counts nights and writes dates without moving a day", () => {
    expect(addDaysISO("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysISO("2027-03-13", 2)).toBe("2027-03-15"); // the clocks change in New York
    expect(addDaysISO("2027-03-01", -1)).toBe("2027-02-28");
    expect(addMonthsISO("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonthsISO("2026-12-20", 12)).toBe("2027-12-20");
    expect(nightsBetween("2027-03-10", "2027-04-10")).toBe(31);
    expect(formatDate("2027-01-10")).toBe("10 Jan 2027");
    expect(monthWeeks("2027-01")[0]).toEqual([null, null, null, null, null, "2027-01-01", "2027-01-02"]);
  });
});

describe("the calendar", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-20T06:00:00Z") });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("shows an error, and no days, when booked days are not known", () => {
    const reload = vi.fn();
    render(<Harness calendar={calendarWith({ status: "error", lastDay: "", reload })} />);
    expect(screen.queryByRole("grid")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
    expect(reload).toHaveBeenCalledOnce();
  });

  it("lets nobody choose a day while booked days are loading", () => {
    render(<Harness calendar={calendarWith({ status: "loading", lastDay: "" })} />);
    fireEvent.click(day(/28 December 2026/));
    expect(stay()).toBe(">");
  });

  it("moves with the arrow keys, also into the next month", () => {
    render(<Harness calendar={calendarWith()} />);
    const today = day(/20 December 2026/);
    today.focus();
    fireEvent.keyDown(today, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement?.getAttribute("data-day")).toBe("2027-01-03");
  });
});

describe("stays", () => {
  const booked = [{ start: "2027-01-10", end: "2027-01-12" }];
  it("may touch another stay but not share a night", () => {
    expect(stayConflicts("2027-01-08", "2027-01-10", booked)).toBe(false);
    expect(stayConflicts("2027-01-12", "2027-01-14", booked)).toBe(false);
    expect(stayConflicts("2027-01-09", "2027-01-11", booked)).toBe(true);
    expect(stayConflicts("2027-01-01", "2027-02-01", booked)).toBe(true);
  });
  it("knows a real day", () => {
    expect(isDayISO("2027-02-28")).toBe(true);
    expect(isDayISO("2027-02-30")).toBe(false);
    expect(isDayISO(null)).toBe(false);
  });
});
