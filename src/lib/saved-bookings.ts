import * as React from "react";
import type { PublicBookingResult } from "@/lib/database.types";
import { isDayISO, todayInNepal } from "@/lib/dates";

/** A request sent from this browser. Never add the guest's name, phone,
 *  email or ID here: other people may use the same browser. */
export interface SavedBooking {
  number: string;
  /** The booking's internal id, used only to start an eSewa payment (the
   *  server still checks the Google sign-in owns it). Older saved requests
   *  don't have it. */
  id?: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  total: number;
  pricingMethod: "daily" | "monthly";
  /** The day it was sent, in Nepal. */
  sentOn: string;
}

const KEY = "jikmis-my-bookings";
const EMPTY: SavedBooking[] = [];

function isSaved(value: unknown): value is SavedBooking {
  const b = value as SavedBooking | null;
  return (
    !!b &&
    typeof b.number === "string" &&
    (b.id === undefined || typeof b.id === "string") &&
    typeof b.roomNumber === "string" &&
    typeof b.roomType === "string" &&
    typeof b.nights === "number" &&
    typeof b.total === "number" &&
    isDayISO(b.checkIn) &&
    isDayISO(b.checkOut) &&
    isDayISO(b.sentOn)
  );
}

function readRaw() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): SavedBooking[] {
  if (!raw) return EMPTY;
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? list.filter(isSaved) : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function toSavedBooking(booking: PublicBookingResult): SavedBooking {
  return {
    number: booking.booking_number,
    id: booking.booking_id,
    roomNumber: booking.room_number,
    roomType: booking.room_type,
    checkIn: booking.check_in,
    checkOut: booking.check_out,
    nights: booking.nights,
    total: Number(booking.total_amount),
    pricingMethod: booking.pricing_method,
    sentOn: todayInNepal(),
  };
}

const listeners = new Set<() => void>();

/** Newest first. */
export function saveBooking(booking: SavedBooking) {
  const others = parse(readRaw()).filter((b) => b.number !== booking.number);
  try {
    window.localStorage.setItem(KEY, JSON.stringify([booking, ...others]));
  } catch {
    // Storage is full or turned off. The result page still gets the booking.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify); // another tab
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

export function useSavedBookings() {
  const raw = React.useSyncExternalStore(subscribe, readRaw);
  return React.useMemo(() => parse(raw), [raw]);
}

/** The stay that comes next (or is happening now) and has not ended. */
export function nextStay(bookings: SavedBooking[], today: string) {
  return bookings.filter((b) => b.checkOut >= today).sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0];
}
