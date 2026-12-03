import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  calculateEmi,
  EmiResult,
  formatCurrency,
  LOAN_LIMITS,
  TenureUnit,
  validateEmiInputs,
} from '../utils/emi';
import './EmiCalculator.css';

export interface EmiCalculatorProps {
  defaultAmount?: number;
  defaultRate?: number;
  defaultTenure?: number;
  defaultTenureUnit?: TenureUnit;
  currency?: string;
  locale?: string;
  title?: string;
  onCalculate?: (result: EmiResult | null) => void;
}

const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export const EmiCalculator: React.FC<EmiCalculatorProps> = ({
  defaultAmount = LOAN_LIMITS.amount.defaultValue,
  defaultRate = LOAN_LIMITS.annualRate.defaultValue,
  defaultTenure = LOAN_LIMITS.tenureYears.defaultValue,
  defaultTenureUnit = 'years',
  currency = 'INR',
  locale = 'en-IN',
  title = 'Loan EMI Calculator',
  onCalculate,
}) => {
  const baseId = useId();
  const amountId = `${baseId}-amount`;
  const rateId = `${baseId}-rate`;
  const tenureId = `${baseId}-tenure`;

  const [amountInput, setAmountInput] = useState<string>(String(defaultAmount));
  const [rateInput, setRateInput] = useState<string>(String(defaultRate));
  const [tenureInput, setTenureInput] = useState<string>(String(defaultTenure));
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>(defaultTenureUnit);

  const validation = useMemo(
    () =>
      validateEmiInputs({
        amount: amountInput,
        annualRate: rateInput,
        tenure: tenureInput,
        tenureUnit,
      }),
    [amountInput, rateInput, tenureInput, tenureUnit]
  );

  const result = useMemo<EmiResult | null>(() => {
    if (!validation.isValid || !validation.parsed) {
      return null;
    }
    return calculateEmi(validation.parsed);
  }, [validation]);

  useEffect(() => {
    onCalculate?.(result);
  }, [result, onCalculate]);

  const handleTenureUnitChange = (nextUnit: TenureUnit) => {
    if (nextUnit === tenureUnit) {
      return;
    }

    const numericTenure = Number(tenureInput.trim());
    if (Number.isFinite(numericTenure) && numericTenure > 0) {
      const converted =
        nextUnit === 'months'
          ? Math.min(LOAN_LIMITS.tenureMonths.max, Math.round(numericTenure * 12))
          : Math.max(LOAN_LIMITS.tenureYears.min, Math.round(numericTenure / 12));
      setTenureInput(String(converted));
    }

    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setAmountInput(String(defaultAmount));
    setRateInput(String(defaultRate));
    setTenureInput(String(defaultTenure));
    setTenureUnit(defaultTenureUnit);
  };

  const tenureLimits =
    tenureUnit === 'years' ? LOAN_LIMITS.tenureYears : LOAN_LIMITS.tenureMonths;

  const sliderAmount = Number.isFinite(Number(amountInput))
    ? Math.min(LOAN_LIMITS.amount.max, Math.max(LOAN_LIMITS.amount.min, Number(amountInput)))
    : LOAN_LIMITS.amount.min;

  const sliderRate = Number.isFinite(Number(rateInput))
    ? Math.min(LOAN_LIMITS.annualRate.max, Math.max(LOAN_LIMITS.annualRate.min, Number(rateInput)))
    : LOAN_LIMITS.annualRate.min;

  const sliderTenure = Number.isFinite(Number(tenureInput))
    ? Math.min(tenureLimits.max, Math.max(tenureLimits.min, Number(tenureInput)))
    : tenureLimits.min;

  const principalArcLength = result
    ? (result.principalPercentage / 100) * DONUT_CIRCUMFERENCE
    : DONUT_CIRCUMFERENCE;
  const interestArcLength = result
    ? (result.interestPercentage / 100) * DONUT_CIRCUMFERENCE
    : 0;

  return (
    <section className="emi-card" aria-labelledby={`${baseId}-heading`}>
      <header className="emi-header">
        <div>
          <p className="emi-eyebrow">Repayment Estimator</p>
          <h1 id={`${baseId}-heading`} className="emi-title">
            {title}
          </h1>
        </div>
        <button type="button" className="emi-reset-btn" onClick={handleReset}>
          Reset
        </button>
      </header>

      <div className="emi-grid">
        <form className="emi-inputs" noValidate onSubmit={(e) => e.preventDefault()}>
          <div className="emi-field">
            <div className="emi-label-row">
              <label htmlFor={amountId} className="emi-label">
                Loan Amount
              </label>
              <div className="emi-input-wrap">
                <span className="emi-affix" aria-hidden="true">
                  {currency === 'INR' ? '₹' : currency}
                </span>
                <input
                  id={amountId}
                  name="amount"
                  type="number"
                  inputMode="decimal"
                  min={LOAN_LIMITS.amount.min}
                  max={LOAN_LIMITS.amount.max}
                  step={LOAN_LIMITS.amount.step}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  aria-invalid={Boolean(validation.errors.amount)}
                  aria-describedby={validation.errors.amount ? `${amountId}-error` : undefined}
                  className={`emi-number-input ${validation.errors.amount ? 'has-error' : ''}`}
                />
              </div>
            </div>
            <input
              type="range"
              aria-label="Loan Amount slider"
              min={LOAN_LIMITS.amount.min}
              max={LOAN_LIMITS.amount.max}
              step={LOAN_LIMITS.amount.step}
              value={sliderAmount}
              onChange={(e) => setAmountInput(e.target.value)}
              className="emi-slider"
            />
            <div className="emi-range-hints">
              <span>{formatCurrency(LOAN_LIMITS.amount.min, locale, currency, 0)}</span>
              <span>{formatCurrency(LOAN_LIMITS.amount.max, locale, currency, 0)}</span>
            </div>
            {validation.errors.amount && (
              <p id={`${amountId}-error`} className="emi-error" role="alert">
                {validation.errors.amount}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-label-row">
              <label htmlFor={rateId} className="emi-label">
                Interest Rate (p.a.)
              </label>
              <div className="emi-input-wrap">
                <input
                  id={rateId}
                  name="annualRate"
                  type="number"
                  inputMode="decimal"
                  min={LOAN_LIMITS.annualRate.min}
                  max={LOAN_LIMITS.annualRate.max}
                  step={LOAN_LIMITS.annualRate.step}
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  aria-invalid={Boolean(validation.errors.annualRate)}
                  aria-describedby={validation.errors.annualRate ? `${rateId}-error` : undefined}
                  className={`emi-number-input ${validation.errors.annualRate ? 'has-error' : ''}`}
                />
                <span className="emi-affix emi-affix-right" aria-hidden="true">
                  %
                </span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Interest Rate slider"
              min={LOAN_LIMITS.annualRate.min}
              max={LOAN_LIMITS.annualRate.max}
              step={LOAN_LIMITS.annualRate.step}
              value={sliderRate}
              onChange={(e) => setRateInput(e.target.value)}
              className="emi-slider"
            />
            <div className="emi-range-hints">
              <span>{LOAN_LIMITS.annualRate.min}%</span>
              <span>{LOAN_LIMITS.annualRate.max}%</span>
            </div>
            {validation.errors.annualRate && (
              <p id={`${rateId}-error`} className="emi-error" role="alert">
                {validation.errors.annualRate}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-label-row">
              <label htmlFor={tenureId} className="emi-label">
                Loan Tenure
              </label>
              <div className="emi-tenure-controls">
                <input
                  id={tenureId}
                  name="tenure"
                  type="number"
                  inputMode="numeric"
                  min={tenureLimits.min}
                  max={tenureLimits.max}
                  step={tenureLimits.step}
                  value={tenureInput}
                  onChange={(e) => setTenureInput(e.target.value)}
                  aria-invalid={Boolean(validation.errors.tenure)}
                  aria-describedby={validation.errors.tenure ? `${tenureId}-error` : undefined}
                  className={`emi-number-input emi-tenure-input ${validation.errors.tenure ? 'has-error' : ''}`}
                />
                <div className="emi-unit-toggle" role="group" aria-label="Tenure unit">
                  <button
                    type="button"
                    className={`emi-unit-btn ${tenureUnit === 'years' ? 'is-active' : ''}`}
                    onClick={() => handleTenureUnitChange('years')}
                    aria-pressed={tenureUnit === 'years'}
                  >
                    Yr
                  </button>
                  <button
                    type="button"
                    className={`emi-unit-btn ${tenureUnit === 'months' ? 'is-active' : ''}`}
                    onClick={() => handleTenureUnitChange('months')}
                    aria-pressed={tenureUnit === 'months'}
                  >
                    Mo
                  </button>
                </div>
              </div>
            </div>
            <input
              type="range"
              aria-label="Loan Tenure slider"
              min={tenureLimits.min}
              max={tenureLimits.max}
              step={tenureLimits.step}
              value={sliderTenure}
              onChange={(e) => setTenureInput(e.target.value)}
              className="emi-slider"
            />
            <div className="emi-range-hints">
              <span>
                {tenureLimits.min} {tenureUnit === 'years' ? 'Yr' : 'Mo'}
              </span>
              <span>
                {tenureLimits.max} {tenureUnit === 'years' ? 'Yr' : 'Mo'}
              </span>
            </div>
            {validation.errors.tenure && (
              <p id={`${tenureId}-error`} className="emi-error" role="alert">
                {validation.errors.tenure}
              </p>
            )}
          </div>
        </form>

        <div className="emi-output" aria-live="polite">
          <div className="emi-primary-metric">
            <span className="emi-metric-label">Monthly EMI</span>
            <strong className="emi-metric-value" data-testid="monthly-emi">
              {result ? formatCurrency(result.monthlyEmi, locale, currency) : '—'}
            </strong>
            <span className="emi-metric-subtext">
              {result
                ? `Payable over ${result.tenureMonths} ${result.tenureMonths === 1 ? 'month' : 'months'}`
                : 'Enter valid values to calculate'}
            </span>
          </div>

          <div className="emi-chart-row">
            <svg
              className="emi-donut"
              viewBox="0 0 140 140"
              role="img"
              aria-label={
                result
                  ? `Principal ${result.principalPercentage.toFixed(1)}%, Interest ${result.interestPercentage.toFixed(1)}%`
                  : 'Principal and interest breakdown chart'
              }
            >
              <circle
                cx="70"
                cy="70"
                r={DONUT_RADIUS}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="16"
              />
              {result && (
                <>
                  <circle
                    cx="70"
                    cy="70"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth="16"
                    strokeDasharray={`${principalArcLength} ${DONUT_CIRCUMFERENCE}`}
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="16"
                    strokeDasharray={`${interestArcLength} ${DONUT_CIRCUMFERENCE}`}
                    strokeDashoffset={-principalArcLength}
                    transform="rotate(-90 70 70)"
                  />
                </>
              )}
            </svg>

            <div className="emi-legend">
              <div className="emi-legend-item">
                <span className="emi-dot emi-dot-principal" aria-hidden="true" />
                <div>
                  <span className="emi-legend-label">Principal</span>
                  <span className="emi-legend-percent">
                    {result ? `${result.principalPercentage.toFixed(1)}%` : '—'}
                  </span>
                </div>
              </div>
              <div className="emi-legend-item">
                <span className="emi-dot emi-dot-interest" aria-hidden="true" />
                <div>
                  <span className="emi-legend-label">Interest</span>
                  <span className="emi-legend-percent">
                    {result ? `${result.interestPercentage.toFixed(1)}%` : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <dl className="emi-summary-list">
            <div className="emi-summary-item">
              <dt>Principal Amount</dt>
              <dd data-testid="principal-amount">
                {result ? formatCurrency(result.principal, locale, currency) : '—'}
              </dd>
            </div>
            <div className="emi-summary-item">
              <dt>Total Interest</dt>
              <dd data-testid="total-interest">
                {result ? formatCurrency(result.totalInterest, locale, currency) : '—'}
              </dd>
            </div>
            <div className="emi-summary-item emi-summary-total">
              <dt>Total Payment</dt>
              <dd data-testid="total-payment">
                {result ? formatCurrency(result.totalPayment, locale, currency) : '—'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};
