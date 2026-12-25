# Proposals that wait for the owner's yes

Nothing here is used by the website or run on the database.

## Question 5: real booking status and "ask to cancel" online

Today a guest cannot read the real status, so the website shows "Pending
confirmation, when you booked" and a WhatsApp button.

[`guest-booking-status.sql`](guest-booking-status.sql) would add a safe way:

- A guest proves who they are with Google or the 6-digit email code. A booking
  number alone is never enough.
- They see only the status, total, paid and balance of their own booking.
- "Ask to change or cancel" makes a note for staff. It cancels nothing and
  moves no money.

After your yes: move the file to the migrations folder of the staff website,
test it there, add a small list for staff, and connect "My bookings".

## Question 6: pay the advance online with eSewa

The server code exists (`esewa-initiate`, `esewa-verify`). It decides the amount
itself and works only for guests who signed in with Google. The website has no
payment pages, so nothing is turned on.

After your yes, in this order:

1. Finish an eSewa merchant account and get the live product code and key.
2. Add a "Pay with eSewa" button and two pages: "Payment received" and "Payment
   not finished". They show only what `esewa-verify` answers, never what the
   web address says.
3. Test everything in eSewa's test mode with the owner's own account.
4. Put the live code, key and address in the Supabase secrets, never in code.
5. Keep the QR code for guests who use the email code, and for days when eSewa
   does not work.
