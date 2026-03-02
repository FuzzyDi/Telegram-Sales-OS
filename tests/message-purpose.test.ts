import { describe, it, expect } from 'vitest';
import { validateMessagePurpose, systemMessageAllowed } from '../apps/api/src/services/billing';

describe('message purpose enforcement', () => {
  it('requires order ref for system messages', () => {
    expect(validateMessagePurpose('SYSTEM', false)).toBe(false);
  });

  it('degrades system templates on overage', () => {
    expect(systemMessageAllowed('ORDER_READY', true)).toBe(true);
    expect(systemMessageAllowed('GENERIC', true)).toBe(false);
  });
});
