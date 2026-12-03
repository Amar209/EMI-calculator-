# Loan EMI Calculator

A self-contained, accessible **Loan EMI Calculator** built with **React + TypeScript + Vite**, also registered as a standard Shadow DOM Web Component (`<emi-calculator>`).

**Live Demo:** https://amar209.github.io/EMI-calculator-/

## Features

- **Inputs**: Loan Amount, Annual Interest Rate (%), and Loan Tenure with a **Years / Months** unit toggle.
- **Synced Controls**: Direct numeric entry paired with range sliders and a one-click **Reset**.
- **Validation**: Real-time inline validation for empty, non-numeric, out-of-range, and non-integer tenure inputs with accessible ARIA attributes (`aria-invalid`, `aria-describedby`, `role="alert"`).
- **Outputs**: Monthly EMI, Principal Amount, Total Interest Payable, Total Payment, and a lightweight inline SVG breakdown chart.
- **Edge Case Handling**: Cleanly handles `0%` interest loans (`EMI = P / n`) without division-by-zero errors.

## Formula

For principal $P$, monthly interest rate $r = \frac{R}{12 \times 100}$, and tenure $n$ months:

- When $r > 0$:
  $$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}$$
- When $r = 0$:
  $$\text{EMI} = \frac{P}{n}$$
- $\text{Total Payment} = \text{EMI} \times n$
- $\text{Total Interest} = \text{Total Payment} - P$

## Validation Rules

| Field | Allowed Range | Notes |
| --- | --- | --- |
| Loan Amount | `1,000` – `10,00,00,000` | Finite number |
| Interest Rate | `0%` – `60%` | Supports decimals (e.g. `8.75`) |
| Tenure | `1` – `30` years or `1` – `360` months | Must be a whole integer |

## Usage

### Local Development

```bash
npm install
npm run dev
```

### Run Tests & Build

```bash
npm test
npm run build
```

### Embedding as a React Component or Web Component

```tsx
import { EmiCalculator } from './components/EmiCalculator';

<EmiCalculator defaultAmount={500000} defaultRate={9.5} defaultTenure={5} currency="INR" />;
```

Or via the registered custom element:

```html
<emi-calculator default-amount="500000" default-rate="9.5" default-tenure="5" default-tenure-unit="years"></emi-calculator>
```

## Design Choices

- **Pure Calculation Module (`src/utils/emi.ts`)**: Math and validation are decoupled from React state so financial formulas can be unit-tested independently.
- **Zero External Chart/UI Dependencies**: Uses CSS + inline SVG for the principal-vs-interest donut chart to keep bundle size small and CodeSandbox setup instant.
