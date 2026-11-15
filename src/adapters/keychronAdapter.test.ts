import { describe, expect, it } from 'vitest';
import { keychronAdapter } from './keychronAdapter';

describe('Keychron adapter seam', () => {
  it('reports no support for any supplied ID until an exact device is verified', () => {
    for (const id of ['keychron', 'keychron-k2', '']) {
      expect(keychronAdapter.getCapabilities(id)).toStrictEqual({ kind: 'not-found' });
    }
  });
});
