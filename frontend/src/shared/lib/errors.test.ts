import { describe, expect, it } from 'vitest';
import { getErrorMessage } from '@/shared/lib/errors';

describe('getErrorMessage', () => {
  it('uses the message from Error instances', () => {
    expect(getErrorMessage(new Error('Request failed'), 'Fallback')).toBe(
      'Request failed',
    );
  });

  it('uses a message from API error objects', () => {
    expect(getErrorMessage({ error: 'API failure' }, 'Fallback')).toBe(
      'API failure',
    );
  });

  it('uses the fallback when the error has no usable message', () => {
    expect(getErrorMessage({ message: '' }, 'Fallback')).toBe('Fallback');
  });
});
