# Expense Split and Admin access guide

## Expense Split workflow
1. Create a group (for example, `Flat 204`, `Goa trip`, or `Dinner`).
2. Add friends using their registered `@chitkara.edu.in` email.
3. Enter an expense name and total amount in rupees.
4. Select everyone who shared the expense.
5. Choose **Split equally** for automatic shares, or **Set each person's share** for custom values. Custom shares must add up to the total; the page shows the remaining amount before enabling Add expense.
6. Check **Who owes whom?** and **Member balances** after saving.
7. When someone pays another member outside the app, use **Record payment** to record that transfer. This records a payment; it does not move money or verify a bank/UPI transfer.
8. A member may leave only when their calculated net balance is zero (within ₹0.01). Otherwise the API rejects the request and explains the amount.
9. If a member leaves while others remain, the group and history remain for the remaining members. When the final member leaves, the empty group and its settlement records are deleted.

## Admin login
1. Choose the admin's official `@chitkara.edu.in` email address.
2. Add that exact email to `ADMIN_EMAILS` in `backend/server/.env`, e.g. `ADMIN_EMAILS=admin.person@chitkara.edu.in`. Multiple addresses may be comma-separated.
3. Restart the Express backend.
4. The admin must have a normal C.Campus account with that same email and complete college-email OTP verification. If no account exists, create one through **Create account** using that email, then verify the OTP.
5. Open `/login` and sign in using the same email and password. The server derives admin access from the allowlist; public signup has no admin role selector. An allowlisted user is redirected to `/admin`.
6. Admin APIs remain protected server-side. `ADMIN_EMAILS` is an allowlist, not a password. Keep `.env` private and never commit it to GitHub.
