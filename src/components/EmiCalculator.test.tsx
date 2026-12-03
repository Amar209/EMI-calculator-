import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EmiCalculator } from './EmiCalculator';

describe('EmiCalculator', () => {
  it('renders default calculation for 10,00,000 at 8.5% for 20 years', () => {
    render(<EmiCalculator />);

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹8,678.23');
    expect(screen.getByTestId('principal-amount')).toHaveTextContent('₹10,00,000');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹10,82,775.76');
  });

  it('updates EMI and total interest when inputs and tenure unit change', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    const rateInput = screen.getByLabelText('Interest Rate (p.a.)');
    const tenureInput = screen.getByLabelText('Loan Tenure');

    await user.clear(amountInput);
    await user.type(amountInput, '120000');

    await user.clear(rateInput);
    await user.type(rateInput, '0');

    await user.click(screen.getByRole('button', { name: 'Mo' }));
    await user.clear(tenureInput);
    await user.type(tenureInput, '12');

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,000');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹0');
    expect(screen.getByTestId('total-payment')).toHaveTextContent('₹1,20,000');
  });

  it('shows inline validation error and hides numeric output when invalid', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    await user.clear(amountInput);
    await user.type(amountInput, '100');

    expect(screen.getByRole('alert')).toHaveTextContent(/between 1,000/i);
    expect(amountInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('—');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('—');
  });

  it('resets inputs back to defaults when Reset is clicked', async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    await user.clear(amountInput);
    await user.type(amountInput, '500000');
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹4,339.12');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹8,678.23');
  });
});
