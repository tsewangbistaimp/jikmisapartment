/** One booked stay. The night of `end` is free: it is the check-out day. */
export interface BookedRange {
  start: string;
  end: string;
}

/** True if somebody sleeps in the room on the night that starts this day. */
export function isNightBooked(day: string, ranges: BookedRange[]) {
  return ranges.some((r) => day >= r.start && day < r.end);
}

/** True if the stay shares at least one night with a booked stay. Leaving on
 *  the day another guest arrives is fine, and so is arriving on the day
 *  another guest leaves. */
export function stayConflicts(checkIn: string, checkOut: string, ranges: BookedRange[]) {
  return ranges.some((r) => checkIn < r.end && checkOut > r.start);
}
