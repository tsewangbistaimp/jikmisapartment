import { AlertTriangle, Loader2, RefreshCw, TrendingDown } from "lucide-react";
import type { useBookingPrice } from "@/hooks/useBookingPrice";
import { advanceFor, formatExact } from "@/lib/money";
import { Button } from "@/components/ui/button";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-slate-600">
      <dt>{label}</dt>
      <dd className="text-right font-medium text-ink-800">{value}</dd>
    </div>
  );
}

/** Shows the price the server gave. It never works out a price itself. */
export function PriceSummary({ price }: { price: ReturnType<typeof useBookingPrice> }) {
  if (price.status === "error") {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl bg-red-50 px-4 py-8 text-center">
        <AlertTriangle className="h-5 w-5 text-red-600" />
        <p className="text-sm font-medium text-red-700">We could not load the price. You can send your request when the price is shown.</p>
        <Button type="button" size="sm" variant="outline" onClick={price.reload}>
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }
  const quote = price.quote;
  if (!quote) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading the price…
      </p>
    );
  }

  const longStay = quote.pricing_method === "monthly" && quote.long_term_daily_rate != null;
  return (
    <div className="rounded-2xl border border-slate-100 bg-surface p-4 sm:p-5">
      <dl className="space-y-2.5 text-sm">
        <Row label="Nights" value={String(quote.nights)} />
        {longStay && quote.monthly_rate != null && <Row label="Monthly rate" value={formatExact(quote.monthly_rate)} />}
        <Row label="Price per night" value={formatExact(longStay ? quote.long_term_daily_rate! : quote.daily_rate)} />
        <div className="flex items-center justify-between gap-4 border-t border-dashed border-slate-200 pt-2.5 text-base font-semibold text-ink-900">
          <dt>Grand total</dt>
          <dd>{formatExact(quote.total_amount)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-xl bg-gold-50 px-3 py-2.5 font-semibold text-ink-900">
          <dt>50% advance to pay</dt>
          <dd>{formatExact(advanceFor(quote.total_amount))}</dd>
        </div>
      </dl>
      {longStay && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">
          <TrendingDown className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <span className="font-semibold">Long-stay price used.</span> The price per night is the monthly rate divided by 30.
          </span>
        </p>
      )}
      <p className="mt-3 text-xs text-slate-500">You pay nothing now. You pay the advance after you send the request.</p>
    </div>
  );
}
