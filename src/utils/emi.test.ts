import { describe, expect, it } from 'vitest';
import { calculateEmi, formatCurrency, validateEmiInputs } from './emi';

describe('validateEmiInputs', () => {
  it('accepts valid inputs in years and converts to months', () => {
    const outcome = validateEmiInputs({
      amount: '1000000',
      annualRate: '8.5',
      tenure: '20',
      tenureUnit: 'years',
    });

    expect(outcome.isValid).toBe(true);
    expect(outcome.errors).toEqual({});
    expect(outcome.parsed).toEqual({
      amount: 1000000,
      annualRate: 8.5,
      tenureMonths: 240,
    });
  });

  it('accepts valid inputs in months and 0% interest', () => {
    const outcome = validateEmiInputs({
      amount: '120000',
      annualRate: '0',
      tenure: '12',
      tenureUnit: 'months',
    });

    expect(outcome.isValid).toBe(true);
    expect(outcome.parsed).toEqual({
      amount: 120000,
      annualRate: 0,
      tenureMonths: 12,
    });
  });

  it('rejects empty, out-of-range, and non-integer tenure inputs', () => {
    const outcome = validateEmiInputs({
      amount: '500',
      annualRate: '75',
      tenure: '2.5',
      tenureUnit: 'years',
    });

    expect(outcome.isValid).toBe(false);
    expect(outcome.parsed).toBeNull();
    expect(outcome.errors.amount).toBeDefined();
    expect(outcome.errors.annualRate).toBeDefined();
    expect(outcome.errors.tenure).toBeDefined();
  });

  it('rejects empty fields', () => {
    const outcome = validateEmiInputs({
      amount: '',
      annualRate: '',
      tenure: '',
      tenureUnit: 'months',
    });

    expect(outcome.isValid).toBe(false);
    expect(outcome.errors.amount).toMatch(/valid loan amount/i);
    expect(outcome.errors.annualRate).toMatch(/valid interest rate/i);
    expect(outcome.errors.tenure).toMatch(/valid loan tenure/i);
  });
});

describe('calculateEmi', () => {
  it('calculates benchmark EMI and total interest accurately', () => {
    const result = calculateEmi({
      amount: 1_000_000,
      annualRate: 8.5,
      tenureMonths: 240,
    });

    expect(result.monthlyEmi).toBeCloseTo(8678.23, 2);
    expect(result.totalPayment).toBeCloseTo(2_082_775.76, 1);
    expect(result.totalInterest).toBeCloseTo(1_082_775.76, 1);
    expect(result.principalPercentage + result.interestPercentage).toBeCloseTo(100, 5);
  });

  it('handles 0% interest rate without division by zero', () => {
    const result = calculateEmi({
      amount: 120_000,
      annualRate: 0,
      tenureMonths: 12,
    });

    expect(result.monthlyEmi).toBe(10_000);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(120_000);
    expect(result.principalPercentage).toBe(100);
    expect(result.interestPercentage).toBe(0);
  });

  it('formats INR values cleanly', () => {
    expect(formatCurrency(8678.23, 'en-IN', 'INR')).toBe('₹8,678.23');
    expect(formatCurrency(10000, 'en-IN', 'INR')).toBe('₹10,000');
  });
});
