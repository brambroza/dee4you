import { describe, expect, it } from 'vitest';
import { DEFAULT_LANDING_TEMPLATE, LANDING_TEMPLATES, LANDING_TEMPLATE_KEYS, isLandingTemplate, landingPreviewHref, parseLandingTemplate, resolveLandingTemplate } from './landing-template';
import { landingTemplateSchema } from './schemas';

describe('landing template list', () => {
  it('keeps the former design as the default', () => {
    expect(DEFAULT_LANDING_TEMPLATE).toBe('classic');
    expect(LANDING_TEMPLATES[0]?.key).toBe('classic');
  });
  it('describes every key exactly once', () => {
    expect(LANDING_TEMPLATES.map((option) => option.key).sort()).toEqual([...LANDING_TEMPLATE_KEYS].sort());
  });
  it('gives every design a name, a description and three colours', () => {
    for (const option of LANDING_TEMPLATES) {
      expect(option.label.trim()).not.toBe('');
      expect(option.description.trim()).not.toBe('');
      expect(option.swatch).toHaveLength(3);
      for (const colour of option.swatch) expect(colour).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe('isLandingTemplate', () => {
  it('accepts the known keys', () => {
    for (const key of LANDING_TEMPLATE_KEYS) expect(isLandingTemplate(key)).toBe(true);
  });
  it('rejects anything else', () => {
    for (const value of ['', 'Route', 'route ', 'unknown', '<script>', null, undefined, 1, ['route'], { key: 'route' }]) expect(isLandingTemplate(value)).toBe(false);
  });
});

describe('parseLandingTemplate', () => {
  it('returns the saved design', () => {
    expect(parseLandingTemplate('bento')).toBe('bento');
  });
  it('falls back to the default when the value is missing or unknown', () => {
    expect(parseLandingTemplate(undefined)).toBe('classic');
    expect(parseLandingTemplate(null)).toBe('classic');
    expect(parseLandingTemplate('neon')).toBe('classic');
  });
});

describe('resolveLandingTemplate', () => {
  it('shows the saved design to visitors', () => {
    expect(resolveLandingTemplate('ticket', '', false)).toBe('ticket');
  });
  it('ignores the preview parameter for visitors', () => {
    expect(resolveLandingTemplate('classic', 'sunrise', false)).toBe('classic');
    expect(resolveLandingTemplate(undefined, 'sunrise', false)).toBe('classic');
  });
  it('lets staff look at another design', () => {
    expect(resolveLandingTemplate('classic', 'sunrise', true)).toBe('sunrise');
    expect(resolveLandingTemplate('route', 'classic', true)).toBe('classic');
  });
  it('gives staff the saved design when the preview value is unknown', () => {
    expect(resolveLandingTemplate('route', 'neon', true)).toBe('route');
    expect(resolveLandingTemplate('route', ['bento', 'ticket'], true)).toBe('route');
  });
});

describe('landingPreviewHref', () => {
  it('points at the public landing page with the design', () => {
    expect(landingPreviewHref('bento')).toBe('/stay?preview=bento');
  });
});

describe('landingTemplateSchema', () => {
  it('accepts every design', () => {
    for (const key of LANDING_TEMPLATE_KEYS) expect(landingTemplateSchema.parse({ landing_template: key })).toEqual({ landing_template: key });
  });
  it('rejects unknown and missing values', () => {
    for (const value of ['', 'neon', 'ROUTE', null, undefined, 3]) expect(landingTemplateSchema.safeParse({ landing_template: value }).success).toBe(false);
  });
});
