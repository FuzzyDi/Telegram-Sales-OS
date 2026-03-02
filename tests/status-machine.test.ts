import { describe, it, expect } from 'vitest';
import { canTransition } from '../apps/api/src/services/status-machine';

describe('status machine', () => {
  it('allows PLACED -> ACCEPTED', () => {
    expect(canTransition('PLACED', 'ACCEPTED')).toBe(true);
  });

  it('blocks PLACED -> COMPLETED', () => {
    expect(canTransition('PLACED', 'COMPLETED')).toBe(false);
  });
});
