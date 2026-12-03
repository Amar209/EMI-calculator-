import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { EmiCalculator, EmiCalculatorProps } from './components/EmiCalculator';
import styles from './components/EmiCalculator.css?inline';
import { TenureUnit } from './utils/emi';

const OBSERVED_ATTRIBUTES = [
  'default-amount',
  'default-rate',
  'default-tenure',
  'default-tenure-unit',
  'currency',
  'locale',
  'title',
] as const;

/**
 * Custom Element wrapper exposing <EmiCalculator /> as <emi-calculator>.
 */
export class EmiCalculatorElement extends HTMLElement {
  private root: Root | null = null;
  private mountPoint: HTMLDivElement | null = null;

  static get observedAttributes() {
    return [...OBSERVED_ATTRIBUTES];
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: 'open' });
      const styleEl = document.createElement('style');
      styleEl.textContent = styles;
      shadow.appendChild(styleEl);

      this.mountPoint = document.createElement('div');
      shadow.appendChild(this.mountPoint);
    }

    if (this.mountPoint && !this.root) {
      this.root = createRoot(this.mountPoint);
    }

    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.root?.unmount();
    this.root = null;
  }

  private getProps(): EmiCalculatorProps {
    const parseNumberAttr = (name: string): number | undefined => {
      const raw = this.getAttribute(name);
      if (raw === null || raw.trim() === '') {
        return undefined;
      }
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : undefined;
    };

    const unitAttr = this.getAttribute('default-tenure-unit');
    const defaultTenureUnit: TenureUnit | undefined =
      unitAttr === 'years' || unitAttr === 'months' ? unitAttr : undefined;

    return {
      defaultAmount: parseNumberAttr('default-amount'),
      defaultRate: parseNumberAttr('default-rate'),
      defaultTenure: parseNumberAttr('default-tenure'),
      defaultTenureUnit,
      currency: this.getAttribute('currency') ?? undefined,
      locale: this.getAttribute('locale') ?? undefined,
      title: this.getAttribute('title') ?? undefined,
    };
  }

  private render() {
    if (!this.root) {
      return;
    }

    this.root.render(
      <React.StrictMode>
        <EmiCalculator
          {...this.getProps()}
          onCalculate={(result) => {
            this.dispatchEvent(
              new CustomEvent('emi-change', {
                detail: result,
                bubbles: true,
                composed: true,
              })
            );
          }}
        />
      </React.StrictMode>
    );
  }
}

export function registerEmiCalculatorElement(tagName = 'emi-calculator') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, EmiCalculatorElement);
  }
}
