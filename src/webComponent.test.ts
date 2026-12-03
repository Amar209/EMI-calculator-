import { describe, expect, it } from 'vitest';
import { registerEmiCalculatorElement } from './webComponent';

describe('<emi-calculator> custom element', () => {
  it('mounts into shadow DOM with initial attributes', async () => {
    registerEmiCalculatorElement();

    const el = document.createElement('emi-calculator');
    el.setAttribute('default-amount', '120000');
    el.setAttribute('default-rate', '0');
    el.setAttribute('default-tenure', '12');
    el.setAttribute('default-tenure-unit', 'months');

    document.body.appendChild(el);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(el.shadowRoot).not.toBeNull();
    const emiNode = el.shadowRoot?.querySelector('[data-testid="monthly-emi"]');
    expect(emiNode?.textContent).toBe('₹10,000');

    el.remove();
  });
});
