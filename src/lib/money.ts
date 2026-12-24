// The server decides every price and total. These helpers only show them, and
// work out the 50% advance from the server's total.

/** The advance is half of the total, rounded to 2 decimals like the database
 *  does it. Done in whole paisa, because 40833.45 * 0.5 in JavaScript rounds
 *  down to 20416.72 while the correct advance is 20416.73. */
export function advanceFor(total: number) {
  const paisa = Math.round(total * 100);
  return Math.ceil(paisa / 2) / 100;
}

function format(amount: number, decimals: number) {
  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency: "NPR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount || 0);
}

/** Whole rupees, for prices in lists and cards. */
export const formatCurrency = (amount: number) => format(amount, 0);

/** The exact amount: paisa are shown when there are any. Use it for anything
 *  the guest must pay. */
export const formatExact = (amount: number) => format(amount, Math.round(amount * 100) % 100 === 0 ? 0 : 2);
