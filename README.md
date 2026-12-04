# dev-harness-lab-ui

Build one screen for a training app called "Affordability lab" (invented rules, toy data).

Inputs: monthly income, monthly debts, new loan payment (numbers), plus a

"Pick a reference case" dropdown that fills the three fields.

Button "Decide". Result card: decision (approve / decline / refer) as a

coloured badge, ratio as a percentage (or "—" if none), the reason codes as

chips, and the explanation text.

Data:

- If import.meta.env.VITE_API_URL is set, call that API:

  GET {VITE_API_URL}/cases → [{id, input:{monthly_income, monthly_debts, new_loan_payment}, expected}]

  POST {VITE_API_URL}/decide with {monthly_income, monthly_debts, new_loan_payment}

    → {decision, ratio, reasons, explanation}

  Use exactly these field names.

- If VITE_API_URL is not set, load public/mock/cases.json (same shape as /cases)

  and public/mock/decisions.json (an object keyed by case id, each value shaped

  like the /decide response). In mock mode only the reference cases can be

  decided: show "Mock mode: pick a reference case" otherwise.

Create those two mock files with these four cases:

  c01-comfortable 4000/500/400 → approve 0.225 RATIO_WITHIN_LIMIT

  c02-stretched 3000/900/600 → decline 0.5 RATIO_OVER_LIMIT

  c03-at-limit 2500/475/400 → approve 0.35 RATIO_WITHIN_LIMIT

  c04-no-income 0/200/300 → refer, ratio null, NO_INCOME

Add these test ids: data-testid="case-select", "income", "debts", "payment",

"decide", "decision", "ratio", "reasons", "explanation".

Show a small "Mock data" or "Live API" label so it is clear which is in use.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/08ed460f-f71a-4335-956e-08acfc3addf4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
