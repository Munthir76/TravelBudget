# Testing and demo guide

## Automated tests
Run `npm test`. The unit tests cover budget totals, overspending, category totals, amount validation, rate caching, HTTP errors and network failures. API tests use mocked responses.

## Demo steps
1. Open the home page and resize the browser to show the responsive layout.
2. Open `#/dashboard` while signed out: it redirects to sign in.
3. Register a new account. Try two different passwords first to show validation.
4. Create a trip with a budget of SAR 5,000.
5. Add SAR 1,200 (Accommodation) and SAR 700 (Transport): SAR 3,100 remains and 38% is used.
6. Add SAR 3,500 to show the over-budget warning, then delete it.
7. Edit an expense, then press `Esc` to cancel. Search and filter the expense history.
8. Refresh the page: the trips are still there.
9. Convert SAR 1,000 to USD in the currency converter.
10. Sign out, then sign in again.
11. Choose the **Other** category: a text box appears and must be filled.
12. Open a trip, press **Share trip** and enter a friend's email. Sign in with the friend's account: the trip appears under **Shared trips**.
13. As the friend, press **Dispute** on an expense and give a reason. Sign in as the owner to see it and press **Resolve**.
