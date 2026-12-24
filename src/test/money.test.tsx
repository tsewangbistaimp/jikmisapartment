import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PriceSummary } from "@/components/booking/PriceSummary";
import { getRoomTypeKey, maxGuestsFor } from "@/data/content";
import type { BookingPriceQuote } from "@/lib/database.types";
import { advanceFor, formatCurrency, formatExact } from "@/lib/money";

vi.mock("@/lib/supabase", () => ({ supabase: {}, supabaseAuth: {} }));

afterEach(cleanup);

const plain = (text: string | null) => (text ?? "").replace(/\s/g, " ");

function show(part: Partial<BookingPriceQuote>) {
  const quote: BookingPriceQuote = {
    nights: 3,
    pricing_method: "daily",
    daily_rate: 3500,
    monthly_rate: 35000,
    long_term_daily_rate: 1166.67,
    total_amount: 10500,
    ...part,
  };
  const { container } = render(<PriceSummary price={{ quote, status: "ready", reload: () => {} }} />);
  return plain(container.textContent);
}

// The totals come from the database. The website only shows them and works out
// the advance. The balance and refund cases belong to the staff website.
describe("the money table", () => {
  it("3 nights at 3,500", () => {
    const text = show({});
    expect(text).toContain("Grand totalNPR 10,500");
    expect(text).toContain("50% advance to payNPR 5,250");
    expect(text).not.toMatch(/monthly rate|long-stay/i);
  });

  it("35 nights with a monthly rate of 35,000 shows the exact paisa", () => {
    const text = show({ nights: 35, pricing_method: "monthly", total_amount: 40833.45 });
    expect(text).toContain("Price per nightNPR 1,166.67");
    expect(text).toContain("Grand totalNPR 40,833.45");
    expect(text).toContain("50% advance to payNPR 20,416.73");
    expect(text).toContain("Long-stay price used");
  });

  it("45 nights with a monthly rate of 45,000", () => {
    const text = show({ nights: 45, pricing_method: "monthly", monthly_rate: 45000, long_term_daily_rate: 1500, total_amount: 67500 });
    expect(text).toContain("Grand totalNPR 67,500");
    expect(text).toContain("50% advance to payNPR 33,750");
  });

  it("follows the server's pricing method, not a fixed number of nights", () => {
    expect(show({ nights: 40, pricing_method: "daily", total_amount: 140000 })).not.toMatch(/long-stay/i);
  });
});

describe("the advance", () => {
  it("rounds half a paisa up, like the database", () => {
    expect(40833.45 * 0.5).not.toBe(20416.73); // why it is done in paisa
    expect(advanceFor(40833.45)).toBe(20416.73);
    expect(advanceFor(0.01)).toBe(0.01);
    expect(advanceFor(10500)).toBe(5250);
  });
  it("shows paisa only when there are any", () => {
    expect(plain(formatExact(5250))).toBe("NPR 5,250");
    expect(plain(formatExact(20416.7))).toBe("NPR 20,416.70");
    expect(plain(formatCurrency(1166.67))).toBe("NPR 1,167");
  });
});

it("shows an error with Try again when the price does not load", () => {
  render(<PriceSummary price={{ quote: null, status: "error", reload: () => {} }} />);
  expect(screen.getByRole("alert").textContent).toContain("could not load the price");
  expect(screen.getByRole("button", { name: /Try again/ })).toBeTruthy();
});

it("finds the room type in the same order as the database", () => {
  expect(getRoomTypeKey("2BHK")).toBe("family");
  expect(getRoomTypeKey("Family Double Room")).toBe("family");
  expect(getRoomTypeKey("Double or Single Studio")).toBe("double");
  expect(getRoomTypeKey("Penthouse")).toBeUndefined();
  expect(["2bhk", "Double Studio", "Single Studio", "Penthouse"].map(maxGuestsFor)).toEqual([5, 3, 2, undefined]);
});
