import * as React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { checkEsewaPayment, recallBookingForPayment, type EsewaCheckResult } from "@/hooks/useEsewaPayment";
import { EsewaResultView } from "@/components/payment/EsewaResultView";

/** eSewa sends the guest here when the payment is cancelled or fails. We
 *  still ask the server to check with eSewa, so the attempt is saved with its
 *  real status (and, in the rare case it did complete, it is recorded). */
export default function EsewaFailure() {
  useSEO("eSewa Payment");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const transactionUuid = params.get("transaction_uuid") ?? "";

  const [result, setResult] = React.useState<EsewaCheckResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [checking, setChecking] = React.useState(false);

  const check = React.useCallback(async () => {
    if (!transactionUuid) {
      // Nothing to check: show "not completed" rather than an error.
      setResult({ outcome: "canceled", status: "canceled", booking_number: null });
      return;
    }
    setChecking(true);
    setError(null);
    const { result: r, error: e } = await checkEsewaPayment({ transaction_uuid: transactionUuid });
    setResult(r);
    setError(e);
    setChecking(false);
  }, [transactionUuid]);

  React.useEffect(() => {
    void check();
  }, [check]);

  const lastBooking = recallBookingForPayment();

  return (
    <EsewaResultView
      result={result}
      error={error}
      checking={checking}
      onCheckAgain={check}
      onTryAgain={lastBooking ? () => navigate("/booking-success", { state: { booking: lastBooking } }) : undefined}
    />
  );
}
