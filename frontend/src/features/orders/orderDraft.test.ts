import { afterEach, expect, it, vi } from 'vitest';
import { loadDraft, saveDraft } from './orderDraft';
import { createOrderSchema } from './schemas';

afterEach(() => vi.unstubAllGlobals());

it('restores partial drafts per account and removes discarded drafts', () => {
  const storage = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: storage.get.bind(storage),
    setItem: storage.set.bind(storage),
    removeItem: storage.delete.bind(storage),
  });
  const draft = {
    title: 'Кран',
    description: '',
    price: '2 500',
    address: '',
    lat: null,
    lng: null,
  };
  expect(saveDraft('one', draft)).toBe('saved');
  expect(loadDraft('one')).toEqual(draft);
  expect(loadDraft('two')).toBeNull();
  expect(saveDraft('one', null)).toBe('empty');
  expect(loadDraft('one')).toBeNull();
  storage.set('one', '{');
  expect(loadDraft('one')).toBeNull();
});

it('reports when the browser cannot store a draft', () => {
  vi.stubGlobal('sessionStorage', null);
  expect(saveDraft('one', { title: 'Кран', description: '' })).toBe(
    'unavailable',
  );
  expect(loadDraft('one')).toBeNull();
});

it('normalizes the budget only for publication', () => {
  const schema = createOrderSchema.shape.price;
  expect(schema.parse('2 500')).toBe(2500);
  expect(schema.parse('')).toBeNull();
  expect(schema.safeParse('1e4').success).toBe(false);
});
