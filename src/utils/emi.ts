export type TenureUnit = 'years' | 'months';

export interface EmiRawInput {
  amount: string;
  annualRate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface EmiValidatedInput {
  amount: number;
  annualRate: number;
  tenureMonths: number;
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  tenureMonths: number;
  principalPercentage: number;
  interestPercentage: number;
}

export interface ValidationErrors {
  amount?: string;
  annualRate?: string;
  tenure?: string;
}

export interface ValidationOutcome {
  isValid: boolean;
  errors: ValidationErrors;
  parsed: EmiValidatedInput | null;
}

export const LOAN_LIMITS = {
  amount: {
    min: 1000,
    max: 100_000_000,
    step: 5000,
    defaultValue: 1_000_000,
  },
  annualRate: {
    min: 0,
    max: 60,
    step: 0.1,
    defaultValue: 8.5,
  },
  tenureYears: {
    min: 1,
    max: 30,
    step: 1,
    defaultValue: 20,
  },
  tenureMonths: {
    min: 1,
    max: 360,
    step: 1,
    defaultValue: 240,
  },
} as const;

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

/**
 * Validates raw form inputs for loan amount, interest rate, and tenure.
 */
export function validateEmiInputs(input: EmiRawInput): ValidationOutcome {
  const errors: ValidationErrors = {};

  const amount = parseFiniteNumber(input.amount);
  if (amount === null) {
    errors.amount = 'Enter a valid loan amount.';
  } else if (amount < LOAN_LIMITS.amount.min || amount > LOAN_LIMITS.amount.max) {
    errors.amount = `Loan amount must be between ${LOAN_LIMITS.amount.min.toLocaleString('en-IN')} and ${LOAN_LIMITS.amount.max.toLocaleString('en-IN')}.`;
  }

  const annualRate = parseFiniteNumber(input.annualRate);
  if (annualRate === null) {
    errors.annualRate = 'Enter a valid interest rate.';
  } else if (annualRate < LOAN_LIMITS.annualRate.min || annualRate > LOAN_LIMITS.annualRate.max) {
    errors.annualRate = `Interest rate must be between ${LOAN_LIMITS.annualRate.min}% and ${LOAN_LIMITS.annualRate.max}%.`;
  }

  const tenureValue = parseFiniteNumber(input.tenure);
  const tenureLimits =
    input.tenureUnit === 'years' ? LOAN_LIMITS.tenureYears : LOAN_LIMITS.tenureMonths;
  const unitLabel = input.tenureUnit === 'years' ? 'years' : 'months';

  if (tenureValue === null) {
    errors.tenure = 'Enter a valid loan tenure.';
  } else if (!Number.isInteger(tenureValue)) {
    errors.tenure = `Tenure in ${unitLabel} must be a whole number.`;
  } else if (tenureValue < tenureLimits.min || tenureValue > tenureLimits.max) {
    errors.tenure = `Tenure must be between ${tenureLimits.min} and ${tenureLimits.max} ${unitLabel}.`;
  }

  const isValid = Object.keys(errors).length === 0;
  if (!isValid || amount === null || annualRate === null || tenureValue === null) {
    return { isValid: false, errors, parsed: null };
  }

  const tenureMonths = input.tenureUnit === 'years' ? tenureValue * 12 : tenureValue;

  return {
    isValid: true,
    errors,
    parsed: {
      amount,
      annualRate,
      tenureMonths,
    },
  };
}

/**
 * Computes monthly EMI, total interest, and total payment using the standard
 * reducing-balance formula (with a zero-interest fallback).
 */
export function calculateEmi({ amount, annualRate, tenureMonths }: EmiValidatedInput): EmiResult {
  if (amount <= 0 || tenureMonths <= 0 || annualRate < 0) {
    throw new Error('Invalid input values for EMI calculation.');
  }

  const monthlyRate = annualRate / (12 * 100);
  let monthlyEmi: number;

  if (monthlyRate === 0) {
    monthlyEmi = amount / tenureMonths;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, tenureMonths);
    monthlyEmi = (amount * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - amount);
  const principalPercentage = totalPayment > 0 ? (amount / totalPayment) * 100 : 100;
  const interestPercentage = 100 - principalPercentage;

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal: amount,
    tenureMonths,
    principalPercentage,
    interestPercentage,
  };
}

/**
 * Formats a numeric value using Intl.NumberFormat with up to 2 decimal places.
 */
export function formatCurrency(
  value: number,
  locale = 'en-IN',
  currency = 'INR',
  maximumFractionDigits = 2
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(value);
}
