import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, invoke } = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: { rpc, functions: { invoke } }, supabaseAuth: { rpc } }));

import { hasUnconfirmedRequest, sendBooking } from "@/lib/send-booking";
import { nextStay, type SavedBooking } from "@/lib/saved-bookings";

const args = {
  p_room_id: "room-1",
  p_check_in: "2027-01-10",
  p_check_out: "2027-01-13",
  p_guest_count: 2,
  p_full_name: "Test Person",
  p_phone: "+9770000000000",
  p_passport_number: "TEST-ID",
  p_email: "test@example.com",
  p_verification_token: "token",
};
const row = {
  booking_id: "id-1",
  booking_number: "JK-99999",
  room_number: "101",
  room_type: "Single Studio",
  check_in: "2027-01-10",
  check_out: "2027-01-13",
  nights: 3,
  total_amount: 10500,
  pricing_method: "daily",
  booking_status: "pending_approval",
};
const saved = () => localStorage.getItem("jikmis-my-bookings");

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
  rpc.mockReset();
  invoke.mockReset().mockResolvedValue({ data: { ok: true }, error: null });
});
afterEach(() => vi.useRealTimers());

describe("sending a request", () => {
  it("saves the booking in the browser without personal details", async () => {
    rpc.mockResolvedValue({ data: [row], error: null });
    const result = await sendBooking(args);
    expect(result.kind).toBe("sent");
    expect(Object.keys(JSON.parse(saved()!)[0]).sort()).toEqual(
      ["checkIn", "checkOut", "id", "nights", "number", "pricingMethod", "roomNumber", "roomType", "sentOn", "total"].sort()
    );
    expect(saved()).not.toMatch(/Test Person|977|example\.com|TEST-ID/);
    expect(hasUnconfirmedRequest()).toBe(false);
  });

  it("is not confirmed after 20 seconds, but takes a late answer", async () => {
    let answer!: (value: unknown) => void;
    rpc.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const sending = sendBooking(args);
    await vi.advanceTimersByTimeAsync(20000);
    const result = await sending;
    expect(result.kind).toBe("unconfirmed");
    expect(hasUnconfirmedRequest()).toBe(true);
    expect(rpc).toHaveBeenCalledOnce();

    answer({ data: [row], error: null });
    const late = result.kind === "unconfirmed" ? await result.late : null;
    expect(late?.kind).toBe("sent");
    expect(hasUnconfirmedRequest()).toBe(false);
  });

  it("is not confirmed when the connection is lost", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "TypeError: Failed to fetch", code: "" } });
    expect((await sendBooking(args)).kind).toBe("unconfirmed");
  });

  it("is refused when the server says the dates are taken", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "P0001", message: "This room is no longer available for the selected dates" } });
    expect(await sendBooking(args)).toMatchObject({ kind: "refused", reason: "dates" });
    expect(hasUnconfirmedRequest()).toBe(false);
    expect(saved()).toBeNull();
  });

  it("tries the email call again after 5 and 20 seconds, and still counts as sent", async () => {
    rpc.mockResolvedValue({ data: [row], error: null });
    invoke.mockResolvedValue({ data: null, error: new Error("down") });
    expect((await sendBooking(args)).kind).toBe("sent");
    expect(invoke).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(5000);
    expect(invoke).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(20000);
    expect(invoke).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(60000);
    expect(invoke).toHaveBeenCalledTimes(3);
    expect(rpc).toHaveBeenCalledOnce();
  });
});

it("finds the next stay that has not ended", () => {
  const stay = (number: string, checkIn: string, checkOut: string) => ({ number, checkIn, checkOut }) as SavedBooking;
  const list = [stay("later", "2027-03-01", "2027-03-04"), stay("ended", "2026-12-01", "2026-12-05"), stay("now", "2026-12-18", "2026-12-20")];
  expect(nextStay(list, "2026-12-20")?.number).toBe("now");
  expect(nextStay(list, "2026-12-21")?.number).toBe("later");
  expect(nextStay(list, "2027-04-01")).toBeUndefined();
});
