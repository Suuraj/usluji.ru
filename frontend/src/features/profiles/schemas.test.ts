import { describe, expect, it } from 'vitest';
import { updateProfileSchema } from '@/features/profiles/schemas';

describe('updateProfileSchema', () => {
  it('trims the name and converts empty optional fields to null', () => {
    const result = updateProfileSchema.safeParse({
      name: '  Алексей  ',
      role: ' ',
      description: '',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        name: 'Алексей',
        role: null,
        description: null,
      });
    }
  });

  it('rejects a blank name', () => {
    expect(updateProfileSchema.safeParse({ name: '  ' }).success).toBe(false);
  });
});
