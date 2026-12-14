import { renderHook } from '@testing-library/react';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('readLocalStorage', () => {
  it('returns the parsed value, or undefined when missing or invalid', () => {
    expect(readLocalStorage('key')).toBeUndefined();
    localStorage.setItem('key', '{"a":1}');
    expect(readLocalStorage('key')).toEqual({ a: 1 });
    localStorage.setItem('key', '{broken');
    expect(readLocalStorage('key')).toBeUndefined();
  });
});

describe('useLocalStorage', () => {
  it('saves the value and saves it again when it changes', () => {
    const { result, rerender } = renderHook(({ value }) => useLocalStorage('key', value), {
      initialProps: { value: [1] },
    });
    expect(localStorage.getItem('key')).toBe('[1]');
    expect(result.current).toBe(false);

    rerender({ value: [1, 2] });
    expect(localStorage.getItem('key')).toBe('[1,2]');
  });

  it('reports a failed write without throwing, and clears it once a write succeeds', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const { result, rerender } = renderHook(({ value }) => useLocalStorage('key', value), {
      initialProps: { value: [1] },
    });
    expect(result.current).toBe(true);

    setItem.mockRestore();
    rerender({ value: [1, 2] });
    expect(result.current).toBe(false);
    expect(localStorage.getItem('key')).toBe('[1,2]');
  });
});
