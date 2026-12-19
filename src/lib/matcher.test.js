import { describe, it, expect } from 'vitest';
import { WEIGHTS } from '../config/config.js';
import { scorePair, findMatchesFor, normalizeText, extractTokens } from './matcher.js';

const baseLost = {
  id: 'lost-1',
  type: 'lost',
  title: 'Lost black Apple earbuds',
  description: '',
  category: 'Electronics',
  color: 'Black',
  brand: 'Apple',
  city: 'Bengaluru',
  venue: 'PES University',
  spot: 'Cafeteria',
  date: '2026-12-10',
  status: 'active',
};

const baseFound = {
  id: 'found-1',
  type: 'found',
  title: 'Found black AirPods near the cafeteria',
  description: '',
  category: 'Electronics',
  color: 'Black',
  brand: '',
  city: 'Bengaluru',
  venue: 'PESU',
  spot: 'Cafeteria',
  date: '2026-12-10',
  status: 'active',
};

describe('matcher config and core rules', () => {
  it('weights in config sum strictly to 100', () => {
    const locationSum = WEIGHTS.location.city + WEIGHTS.location.venue + WEIGHTS.location.spot;
    expect(locationSum).toBe(WEIGHTS.location.total);
    const total =
      WEIGHTS.category +
      WEIGHTS.keywords +
      WEIGHTS.color +
      WEIGHTS.brand +
      WEIGHTS.location.total +
      WEIGHTS.date;
    expect(total).toBe(100);
  });

  it('requires opposite item types (lost vs found)', () => {
    expect(scorePair(baseLost, { ...baseLost, id: 'lost-2' })).toBeNull();
    expect(scorePair(baseFound, { ...baseFound, id: 'found-2' })).toBeNull();
  });

  it('rejects items in different cities after normalization', () => {
    const otherCity = { ...baseFound, city: 'Mumbai' };
    expect(scorePair(baseLost, otherCity)).toBeNull();
  });

  it('excludes recovered items from matching', () => {
    expect(scorePair({ ...baseLost, status: 'recovered' }, baseFound)).toBeNull();
    expect(scorePair(baseLost, { ...baseFound, status: 'recovered' })).toBeNull();
    expect(findMatchesFor(baseLost, [{ ...baseFound, status: 'recovered' }])).toEqual([]);
  });

  it('matches "Lost black Apple earbuds" and "Found black AirPods near the cafeteria" at >= 85%', () => {
    const result = scorePair(baseLost, baseFound);
    expect(result).not.toBeNull();
    expect(result.breakdown.brand.earned).toBe(WEIGHTS.brand);
    expect(result.breakdown.brand.max).toBe(WEIGHTS.brand);
    expect(result.breakdown.color.earned).toBe(WEIGHTS.color);
    expect(result.breakdown.category.earned).toBe(WEIGHTS.category);
    expect(result.total).toBeGreaterThanOrEqual(85);
  });

  it('excludes brand when both brands are blank and no brand hint exists, allowing 100 on other fields', () => {
    const lostNoBrand = {
      ...baseLost,
      title: 'Lost steel bottle',
      category: 'Bottles & Flasks',
      color: 'Blue',
      brand: '',
    };
    const foundNoBrand = {
      ...baseFound,
      title: 'Found steel bottle',
      category: 'Bottles & Flasks',
      color: 'Blue',
      brand: '',
    };
    const result = scorePair(lostNoBrand, foundNoBrand);
    expect(result).not.toBeNull();
    expect(result.breakdown.brand).toEqual({
      earned: 0,
      max: 0,
      note: 'Not provided, excluded from score',
    });
    expect(result.total).toBe(100);
  });

  it('gives neutral half credit (5/10) when only one brand is provided', () => {
    const lostWithBrand = {
      ...baseLost,
      title: 'Lost steel bottle',
      category: 'Bottles & Flasks',
      brand: 'Milton',
    };
    const foundNoBrand = {
      ...baseFound,
      title: 'Found steel bottle',
      category: 'Bottles & Flasks',
      brand: '',
    };
    const result = scorePair(lostWithBrand, foundNoBrand);
    expect(result).not.toBeNull();
    expect(result.breakdown.brand).toEqual({
      earned: 5,
      max: WEIGHTS.brand,
      note: 'Missing on one report',
    });
  });

  it('gives 0/10 when brands are different', () => {
    const lostBrand = {
      ...baseLost,
      title: 'Lost steel bottle',
      category: 'Bottles & Flasks',
      brand: 'Milton',
    };
    const foundDifferentBrand = {
      ...baseFound,
      title: 'Found steel bottle',
      category: 'Bottles & Flasks',
      brand: 'Cello',
    };
    const result = scorePair(lostBrand, foundDifferentBrand);
    expect(result).not.toBeNull();
    expect(result.breakdown.brand).toEqual({
      earned: 0,
      max: WEIGHTS.brand,
      note: 'Different brands',
    });
  });

  it('scores 0 for date when found date is before lost date', () => {
    const earlierFound = { ...baseFound, date: '2026-12-09' };
    const result = scorePair(baseLost, earlierFound);
    expect(result).not.toBeNull();
    expect(result.breakdown.date.earned).toBe(0);
  });

  it('matches venue aliases such as PESU -> PES University for full venue points', () => {
    const result = scorePair(
      { ...baseLost, venue: 'PES University' },
      { ...baseFound, venue: 'pes' }
    );
    expect(result).not.toBeNull();
    expect(result.breakdown.location.venue).toBe(WEIGHTS.location.venue);
  });

  it('matches "Lost black Apple earbuds" and "Found black AirPods near the cafeteria" with differing description lengths at >= 85%', () => {
    const longLost = {
      ...baseLost,
      description: 'Wireless Bluetooth earbuds inside a small matte charging case left on a table.',
    };
    const shortFound = {
      ...baseFound,
      description: 'Charging case.',
    };
    const result = scorePair(longLost, shortFound);
    expect(result).not.toBeNull();
    expect(result.breakdown.keywords.note).toContain('Matched:');
    expect(result.breakdown.keywords.note).toContain('earbuds');
    expect(result.total).toBeGreaterThanOrEqual(85);
  });

  it('scores < 40 for two unrelated items', () => {
    const laptopLost = {
      ...baseLost,
      title: 'Lost silver laptop',
      description: 'MacBook Pro with stickers',
      category: 'Electronics',
      color: 'Silver',
      brand: 'Apple',
      venue: 'Indiranagar Metro Station',
      spot: 'Ticket counter',
      date: '2026-12-01',
    };
    const umbrellaFound = {
      ...baseFound,
      title: 'Found red umbrella',
      description: 'Folding rain umbrella',
      category: 'Umbrella',
      color: 'Red',
      brand: '',
      venue: 'Cubbon Park',
      spot: 'Main gate',
      date: '2026-12-12',
    };
    const result = scorePair(laptopLost, umbrellaFound);
    expect(result).not.toBeNull();
    expect(result.total).toBeLessThan(40);
  });

  it('normalizes text and maps synonyms accurately', () => {
    expect(normalizeText('Lost my Navy AirPods!')).toBe('lost my navy airpods');
    const tokens = extractTokens('Lost my navy AirPods near the cafeteria');
    expect(tokens).toContain('blue');
    expect(tokens).toContain('earbuds');
    expect(tokens).not.toContain('lost');
    expect(tokens).not.toContain('near');
    expect(tokens).not.toContain('the');
  });
});
