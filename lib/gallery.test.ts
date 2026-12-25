import { describe, expect, it } from 'vitest';
import { SWIPE_THRESHOLD, countTarget, mosaicCount, slideIndex, swipeStep, wrapIndex } from './gallery';

describe('wrapIndex', () => {
  it('keeps an index that is inside the list', () => {
    expect(wrapIndex(0, 5)).toBe(0);
    expect(wrapIndex(4, 5)).toBe(4);
  });
  it('goes round at both ends', () => {
    expect(wrapIndex(5, 5)).toBe(0);
    expect(wrapIndex(-1, 5)).toBe(4);
    expect(wrapIndex(-6, 5)).toBe(4);
    expect(wrapIndex(12, 5)).toBe(2);
  });
  it('answers 0 for an empty or broken list', () => {
    expect(wrapIndex(3, 0)).toBe(0);
    expect(wrapIndex(3, -2)).toBe(0);
    expect(wrapIndex(3, 2.5)).toBe(0);
    expect(wrapIndex(Number.NaN, 5)).toBe(0);
  });
  it('drops a fraction of the index', () => {
    expect(wrapIndex(1.9, 5)).toBe(1);
  });
});

describe('swipeStep', () => {
  it('goes to the next photo on a swipe to the left and back on a swipe to the right', () => {
    expect(swipeStep(-SWIPE_THRESHOLD, 0)).toBe(1);
    expect(swipeStep(SWIPE_THRESHOLD, 0)).toBe(-1);
  });
  it('ignores a short movement', () => {
    expect(swipeStep(-(SWIPE_THRESHOLD - 1), 0)).toBe(0);
    expect(swipeStep(10, 0)).toBe(0);
  });
  it('ignores a movement that is mostly vertical', () => {
    expect(swipeStep(-60, 80)).toBe(0);
    expect(swipeStep(60, -60)).toBe(0);
  });
  it('takes a custom threshold', () => {
    expect(swipeStep(-20, 0, 10)).toBe(1);
  });
  it('ignores values that are not numbers', () => {
    expect(swipeStep(Number.NaN, 0)).toBe(0);
    expect(swipeStep(100, Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('mosaicCount', () => {
  it('shows one, three or five photos', () => {
    expect(mosaicCount(0)).toBe(0);
    expect(mosaicCount(1)).toBe(1);
    expect(mosaicCount(2)).toBe(1);
    expect(mosaicCount(3)).toBe(3);
    expect(mosaicCount(4)).toBe(3);
    expect(mosaicCount(5)).toBe(5);
    expect(mosaicCount(40)).toBe(5);
  });
  it('shows none for a broken count', () => {
    expect(mosaicCount(-1)).toBe(0);
    expect(mosaicCount(Number.NaN)).toBe(0);
  });
});

describe('countTarget', () => {
  it('reads a plain whole number', () => {
    expect(countTarget('128')).toBe(128);
    expect(countTarget(' 7 ')).toBe(7);
    expect(countTarget('0')).toBe(0);
  });
  it('leaves other text alone', () => {
    expect(countTarget('PromptPay')).toBeNull();
    expect(countTarget('รวม VAT')).toBeNull();
    expect(countTarget('1,200')).toBeNull();
    expect(countTarget('12.5')).toBeNull();
    expect(countTarget('-3')).toBeNull();
    expect(countTarget('')).toBeNull();
    expect(countTarget(null)).toBeNull();
    expect(countTarget(undefined)).toBeNull();
    expect(countTarget('1234567890')).toBeNull();
  });
});

describe('slideIndex', () => {
  it('finds the photo nearest to the left edge', () => {
    expect(slideIndex(0, 390, 6)).toBe(0);
    expect(slideIndex(390, 390, 6)).toBe(1);
    expect(slideIndex(560, 390, 6)).toBe(1);
    expect(slideIndex(600, 390, 6)).toBe(2);
  });
  it('stays inside the list', () => {
    expect(slideIndex(-50, 390, 6)).toBe(0);
    expect(slideIndex(99999, 390, 6)).toBe(5);
  });
  it('answers 0 when the strip has no size yet', () => {
    expect(slideIndex(100, 0, 6)).toBe(0);
    expect(slideIndex(Number.NaN, 390, 6)).toBe(0);
    expect(slideIndex(100, 390, 0)).toBe(0);
    expect(slideIndex(100, Number.NaN, 6)).toBe(0);
  });
});
