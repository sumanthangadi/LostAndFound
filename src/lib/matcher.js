/**
 * Pure client-side matching engine for Smart Lost & Found.
 * No React imports, no side effects. All weights and dictionaries come from config.js.
 */

import {
  WEIGHTS,
  PARTIAL_SCORES,
  KEYWORD_BLEND,
  KEYWORD_ITEM_TYPE_FLOOR,
  MATCH_THRESHOLDS,
  MATCH_LABELS,
  STOPWORDS,
  SYNONYMS,
  BRAND_HINTS,
  VENUE_ALIASES,
  COLORS,
} from '../config/config.js';
import { stringSimilarity, daysBetween } from './utils.js';

const COLOR_VALUES = new Set(COLORS.map((c) => c.toLowerCase()));
const CANONICAL_ITEM_TYPES = new Set(
  Object.values(SYNONYMS).filter((val) => !COLOR_VALUES.has(val))
);

/**
 * Normalize free text: lowercase, strip punctuation, collapse whitespace.
 */
export function normalizeText(text) {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Light English stemming: strips common suffixes ("ing", "es", "s") safely.
 */
function lightStem(token) {
  if (token.length <= 3) return token;
  if (Object.prototype.hasOwnProperty.call(SYNONYMS, token)) {
    return token;
  }
  if (token.length > 5 && token.endsWith('ing')) {
    return token.slice(0, -3);
  }
  if (token.length > 4 && token.endsWith('es')) {
    if (/(ch|sh|x|s|z|o)es$/.test(token)) {
      return token.slice(0, -2);
    }
    return token.slice(0, -1);
  }
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) {
    return token.slice(0, -1);
  }
  return token;
}

/**
 * Map a token through stemming + SYNONYMS dictionary to a canonical word.
 */
function canonicalizeToken(rawToken) {
  if (Object.prototype.hasOwnProperty.call(SYNONYMS, rawToken)) {
    return SYNONYMS[rawToken];
  }
  const stemmed = lightStem(rawToken);
  if (Object.prototype.hasOwnProperty.call(SYNONYMS, stemmed)) {
    return SYNONYMS[stemmed];
  }
  return stemmed;
}

/**
 * Extract canonical, stopword-filtered tokens from text.
 */
export function extractTokens(text) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  const rawTokens = normalized.split(' ').filter(Boolean);
  const result = [];
  for (const raw of rawTokens) {
    if (STOPWORDS.has(raw)) continue;
    const canonical = canonicalizeToken(raw);
    if (!canonical || STOPWORDS.has(canonical)) continue;
    result.push(canonical);
  }
  return result;
}

/**
 * Normalize a color value through synonym mapping so e.g. "navy" -> "blue", "grey" -> "gray".
 */
function normalizeColor(color) {
  const norm = normalizeText(color);
  if (!norm) return '';
  const tokens = norm.split(' ').filter(Boolean);
  const mapped = tokens.map((t) => SYNONYMS[t] || t);
  return mapped.join(' ');
}

/**
 * Resolve canonical brand from explicit brand field, falling back to BRAND_HINTS
 * scanned from title + description tokens.
 */
function resolveBrand(item) {
  const explicit = normalizeText(item.brand);
  if (explicit) {
    if (Object.prototype.hasOwnProperty.call(BRAND_HINTS, explicit)) {
      return BRAND_HINTS[explicit];
    }
    const parts = explicit.split(' ').filter(Boolean);
    for (const part of parts) {
      if (Object.prototype.hasOwnProperty.call(BRAND_HINTS, part)) {
        return BRAND_HINTS[part];
      }
    }
    return explicit;
  }

  // Fallback: infer brand from product/model keywords in title + description
  const textNorm = normalizeText(`${item.title || ''} ${item.description || ''}`);
  if (!textNorm) return '';
  const words = textNorm.split(' ').filter(Boolean);
  for (const w of words) {
    if (Object.prototype.hasOwnProperty.call(BRAND_HINTS, w)) {
      return BRAND_HINTS[w];
    }
    const stemmed = lightStem(w);
    if (Object.prototype.hasOwnProperty.call(BRAND_HINTS, stemmed)) {
      return BRAND_HINTS[stemmed];
    }
  }
  return '';
}

/**
 * Resolve a venue string through the VENUE_ALIASES map.
 */
export function resolveVenue(venue) {
  const norm = normalizeText(venue);
  if (!norm) return '';
  if (Object.prototype.hasOwnProperty.call(VENUE_ALIASES, norm)) {
    return VENUE_ALIASES[norm];
  }
  return norm;
}

/**
 * Compute blended overlap + Jaccard keyword similarity across title (weight 2) and description (weight 1) tokens,
 * with a floor bonus when both items share a canonical item-type token.
 */
function computeKeywordSimilarity(itemA, itemB) {
  const buildWeightMap = (item) => {
    const map = new Map();
    const titleTokens = extractTokens(item.title);
    const descTokens = extractTokens(item.description);

    for (const tok of titleTokens) {
      map.set(tok, (map.get(tok) || 0) + PARTIAL_SCORES.titleTokenWeight);
    }
    for (const tok of descTokens) {
      map.set(tok, (map.get(tok) || 0) + PARTIAL_SCORES.descriptionTokenWeight);
    }
    return map;
  };

  const mapA = buildWeightMap(itemA);
  const mapB = buildWeightMap(itemB);

  const keys = new Set([...mapA.keys(), ...mapB.keys()]);
  if (keys.size === 0) return { similarity: 0, matchedTokens: [] };

  let intersection = 0;
  let union = 0;
  let sumA = 0;
  let sumB = 0;
  const matchedTokens = [];
  let hasSharedItemType = false;

  for (const k of keys) {
    const a = mapA.get(k) || 0;
    const b = mapB.get(k) || 0;
    sumA += a;
    sumB += b;
    intersection += Math.min(a, b);
    union += Math.max(a, b);
    if (a > 0 && b > 0) {
      matchedTokens.push(k);
      if (CANONICAL_ITEM_TYPES.has(k)) {
        hasSharedItemType = true;
      }
    }
  }

  const jaccard = union === 0 ? 0 : intersection / union;
  const minTotal = Math.min(sumA, sumB);
  const overlapCoefficient = minTotal === 0 ? 0 : intersection / minTotal;

  let similarity =
    KEYWORD_BLEND.overlap * overlapCoefficient + KEYWORD_BLEND.jaccard * jaccard;

  if (hasSharedItemType) {
    similarity = Math.max(similarity, KEYWORD_ITEM_TYPE_FLOOR);
  }

  return { similarity, matchedTokens };
}

/**
 * Compute simple unweighted Jaccard token overlap between two short strings (e.g. exact spot).
 */
function computeTokenOverlap(textA, textB) {
  const setA = new Set(extractTokens(textA));
  const setB = new Set(extractTokens(textB));
  if (setA.size === 0 || setB.size === 0) return 0;
  let shared = 0;
  for (const tok of setA) {
    if (setB.has(tok)) shared += 1;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : shared / union;
}

/**
 * Round a floating-point score neatly to 1 decimal place for breakdown display.
 */
function round1(val) {
  return Math.round(val * 10) / 10;
}

/**
 * Score an optional attribute (color or brand) without giving free points when both are missing.
 */
function scoreOptionalAttribute(lostVal, foundVal, weight, labelPrefix) {
  if (!lostVal && !foundVal) {
    return {
      earned: 0,
      max: 0,
      note: 'Not provided, excluded from score',
    };
  }
  if (!lostVal || !foundVal) {
    return {
      earned: round1(weight * PARTIAL_SCORES.neutralCreditRatio),
      max: weight,
      note: 'Missing on one report',
    };
  }
  if (lostVal === foundVal) {
    return {
      earned: weight,
      max: weight,
      note: `Same ${labelPrefix} (${lostVal})`,
    };
  }
  return {
    earned: 0,
    max: weight,
    note: `Different ${labelPrefix}s`,
  };
}

/**
 * Get display label metadata for a match percentage.
 */
export function getMatchMeta(score) {
  if (score >= MATCH_THRESHOLDS.strong) return MATCH_LABELS.strong;
  if (score >= MATCH_THRESHOLDS.possible) return MATCH_LABELS.possible;
  return MATCH_LABELS.weak;
}

/**
 * Score a pair of items (one lost, one found).
 * Returns { total, breakdown, meta } or null if pre-filters fail.
 */
export function scorePair(lostItem, foundItem) {
  if (!lostItem || !foundItem) return null;
  if (lostItem.id && foundItem.id && lostItem.id === foundItem.id) return null;

  // Pre-filter 1: types must be opposite (lost vs found)
  if (lostItem.type === foundItem.type) return null;
  if (
    (lostItem.type !== 'lost' && lostItem.type !== 'found') ||
    (foundItem.type !== 'lost' && foundItem.type !== 'found')
  ) {
    return null;
  }

  // Ensure lost/found roles align even if caller passed them in reverse order
  const lost = lostItem.type === 'lost' ? lostItem : foundItem;
  const found = lostItem.type === 'lost' ? foundItem : lostItem;

  // Pre-filter 2: both items must be active
  if (lost.status !== 'active' || found.status !== 'active') return null;

  // Pre-filter 3: cities must be equal after normalization
  const lostCity = normalizeText(lost.city);
  const foundCity = normalizeText(found.city);
  if (!lostCity || !foundCity || lostCity !== foundCity) return null;

  // 1. Category (25)
  const sameCategory =
    Boolean(normalizeText(lost.category)) &&
    normalizeText(lost.category) === normalizeText(found.category);
  const categoryScore = sameCategory ? WEIGHTS.category : 0;

  // 2. Item keywords (30) — blended overlap + Jaccard with item-type floor
  const { similarity: keywordSim, matchedTokens } = computeKeywordSimilarity(lost, found);
  const keywordsScore = keywordSim * WEIGHTS.keywords;

  // 3. Color (15)
  const lostColor = normalizeColor(lost.color);
  const foundColor = normalizeColor(found.color);
  const colorBreakdown = scoreOptionalAttribute(lostColor, foundColor, WEIGHTS.color, 'color');

  // 4. Brand (10) — explicit or inferred from BRAND_HINTS
  const lostBrand = resolveBrand(lost);
  const foundBrand = resolveBrand(found);
  const brandBreakdown = scoreOptionalAttribute(lostBrand, foundBrand, WEIGHTS.brand, 'brand');

  // 5. Location (10): city (3) + venue (4) + exact spot (3)
  const cityScore = WEIGHTS.location.city;

  const lostVenue = resolveVenue(lost.venue);
  const foundVenue = resolveVenue(found.venue);
  let venueScore = 0;
  let venueReason = 'Different areas';
  if (lostVenue && foundVenue) {
    if (lostVenue === foundVenue) {
      venueScore = WEIGHTS.location.venue;
      venueReason = 'Exact or alias area match';
    } else {
      const sim = stringSimilarity(lostVenue, foundVenue);
      if (sim >= PARTIAL_SCORES.venueHighSimilarityThreshold) {
        venueScore = WEIGHTS.location.venue;
        venueReason = `Very similar area (${Math.round(sim * 100)}%)`;
      } else if (sim >= PARTIAL_SCORES.venuePartialSimilarityThreshold) {
        venueScore = PARTIAL_SCORES.venuePartial;
        venueReason = `Similar area (${Math.round(sim * 100)}%)`;
      }
    }
  } else {
    venueReason = 'Area missing on one report';
  }

  const lostSpot = normalizeText(lost.spot);
  const foundSpot = normalizeText(found.spot);
  let spotScore = 0;
  let spotReason = 'No spot overlap';
  if (!lostSpot || !foundSpot) {
    spotScore = PARTIAL_SCORES.spotBlank;
    spotReason = 'Spot missing on one report';
  } else {
    const overlap = computeTokenOverlap(lost.spot, found.spot);
    spotScore = overlap * WEIGHTS.location.spot;
    spotReason =
      overlap === 1
        ? 'Exact spot match'
        : overlap > 0
          ? `Spot overlap (${Math.round(overlap * 100)}%)`
          : 'Different spots';
  }

  const locationScore = cityScore + venueScore + spotScore;

  // 6. Date (10): found date must be >= lost date; same day = 10, linear decay to 0 over 14 days
  const diffDays = daysBetween(lost.date, found.date);
  let dateScore = 0;
  let dateReason = 'Date unavailable';
  if (!Number.isNaN(diffDays)) {
    if (diffDays < 0) {
      dateScore = 0;
      dateReason = 'Found before lost date';
    } else if (diffDays === 0) {
      dateScore = WEIGHTS.date;
      dateReason = 'Same day';
    } else if (diffDays >= PARTIAL_SCORES.dateDecayDays) {
      dateScore = 0;
      dateReason = `${diffDays} days apart`;
    } else {
      dateScore = WEIGHTS.date * (1 - diffDays / PARTIAL_SCORES.dateDecayDays);
      dateReason = `${diffDays} day${diffDays === 1 ? '' : 's'} after lost`;
    }
  }

  const earnedPoints =
    categoryScore +
    keywordsScore +
    colorBreakdown.earned +
    brandBreakdown.earned +
    locationScore +
    dateScore;

  const applicableMaxPoints =
    WEIGHTS.category +
    WEIGHTS.keywords +
    colorBreakdown.max +
    brandBreakdown.max +
    WEIGHTS.location.total +
    WEIGHTS.date;

  const total =
    applicableMaxPoints > 0
      ? Math.max(0, Math.min(100, Math.round((earnedPoints / applicableMaxPoints) * 100)))
      : 0;

  return {
    total,
    meta: getMatchMeta(total),
    breakdown: {
      category: {
        earned: round1(categoryScore),
        max: WEIGHTS.category,
        note: sameCategory ? 'Same category' : 'Different category',
      },
      keywords: {
        earned: round1(keywordsScore),
        max: WEIGHTS.keywords,
        note:
          matchedTokens.length > 0
            ? `Matched: ${matchedTokens.join(', ')}`
            : 'No matching keywords',
      },
      color: colorBreakdown,
      brand: brandBreakdown,
      location: {
        earned: round1(locationScore),
        max: WEIGHTS.location.total,
        city: round1(cityScore),
        venue: round1(venueScore),
        spot: round1(spotScore),
        note: `City +${cityScore}, Area +${venueScore} (${venueReason}), Spot +${round1(spotScore)} (${spotReason})`,
      },
      date: {
        earned: round1(dateScore),
        max: WEIGHTS.date,
        note: dateReason,
      },
    },
  };
}

/**
 * Find all active opposite-type matches >= minDisplay for a target item, sorted high to low.
 */
export function findMatchesFor(item, allItems) {
  if (!item || item.status !== 'active' || !Array.isArray(allItems)) return [];
  const matches = [];

  for (const candidate of allItems) {
    if (!candidate || candidate.id === item.id) continue;
    const result = scorePair(item, candidate);
    if (result && result.total >= MATCH_THRESHOLDS.minDisplay) {
      matches.push({
        item: candidate,
        score: result.total,
        meta: result.meta,
        breakdown: result.breakdown,
      });
    }
  }

  matches.sort((a, b) => b.score - a.score || (b.item.date || '').localeCompare(a.item.date || ''));
  return matches;
}
