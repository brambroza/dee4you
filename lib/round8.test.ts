import { describe, expect, it } from 'vitest';
import { LANDING_DESCRIPTION, LANDING_FAQ, LANDING_KEYWORDS, LANDING_POINTS, LANDING_STEPS, LANDING_TITLE, faqJsonLd, isIndexable, topProvinces } from './landing';

describe('landing page wording', () => {
  it('carries both search terms in the title, the keywords and the questions', () => {
    for (const term of ['โรงแรมเซล', 'โรงแรมพนักงานขาย']) {
      expect(LANDING_TITLE).toContain(term);
      expect(LANDING_KEYWORDS).toContain(term);
      expect(LANDING_FAQ.some((item) => item.question.includes(term))).toBe(true);
    }
    expect(LANDING_DESCRIPTION.length).toBeGreaterThan(80);
    expect(LANDING_DESCRIPTION.length).toBeLessThanOrEqual(200);
    expect(LANDING_POINTS).toHaveLength(4);
    expect(LANDING_STEPS).toHaveLength(3);
  });
  it('builds FAQ structured data that is safe inside a script element', () => {
    const data = JSON.parse(faqJsonLd()) as { '@type': string; mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(data['@type']).toBe('FAQPage');
    expect(data.mainEntity).toHaveLength(LANDING_FAQ.length);
    expect(data.mainEntity[0]?.name).toBe(LANDING_FAQ[0]?.question);
    const risky = faqJsonLd([{ question: 'a</script><script>alert(1)', answer: 'b' }]);
    expect(risky).not.toContain('<');
    expect((JSON.parse(risky) as { mainEntity: { name: string }[] }).mainEntity[0]?.name).toBe('a</script><script>alert(1)');
  });
});

describe('search engine indexing switch', () => {
  it('is off unless the deployment turns it on', () => {
    expect(isIndexable(undefined)).toBe(false);
    expect(isIndexable('')).toBe(false);
    expect(isIndexable('0')).toBe(false);
    expect(isIndexable('yes')).toBe(false);
    expect(isIndexable('1')).toBe(true);
    expect(isIndexable('true')).toBe(true);
  });
});

describe('provinces with the most hotels', () => {
  const names = new Map([
    [1, 'เชียงใหม่'],
    [2, 'ขอนแก่น'],
    [3, 'ภูเก็ต'],
  ]);
  it('counts, sorts by count then name, and limits', () => {
    const rows = [1, 1, 2, 2, 3, null, 99].map((province_id) => ({ province_id }));
    expect(topProvinces(rows, names)).toEqual([
      { id: 2, name: 'ขอนแก่น', count: 2 },
      { id: 1, name: 'เชียงใหม่', count: 2 },
      { id: 3, name: 'ภูเก็ต', count: 1 },
    ]);
    expect(topProvinces(rows, names, 1)).toHaveLength(1);
    expect(topProvinces([], names)).toEqual([]);
  });
});

describe('robots.txt, sitemap and descriptions', () => {
  it('reads the site address', async () => {
    const { siteOrigin } = await import('./seo');
    expect(siteOrigin('https://example.com/')).toBe('https://example.com');
    expect(siteOrigin('http://localhost:3100')).toBe('http://localhost:3100');
    expect(siteOrigin('https://example.com/path?x=1')).toBe('https://example.com');
    expect(siteOrigin('')).toBeNull();
    expect(siteOrigin(undefined)).toBeNull();
    expect(siteOrigin('javascript:alert(1)')).toBeNull();
    expect(siteOrigin('not a url')).toBeNull();
  });
  it('closes robots.txt unless indexing is on and the address is known', async () => {
    const { PRIVATE_PATHS, robotsRules } = await import('./seo');
    expect(robotsRules(false, 'https://example.com')).toEqual({ rules: [{ userAgent: '*', disallow: '/' }] });
    expect(robotsRules(true, null)).toEqual({ rules: [{ userAgent: '*', disallow: '/' }] });
    const open = robotsRules(true, 'https://example.com');
    expect(open.sitemap).toBe('https://example.com/sitemap.xml');
    expect(open.host).toBeUndefined();
    expect(open.rules).toEqual([{ userAgent: '*', allow: ['/stay'], disallow: PRIVATE_PATHS }]);
    for (const path of ['/admin', '/stay/booking/', '/api/', '/login']) expect(PRIVATE_PATHS).toContain(path);
  });
  it('lists the landing page and hotels only when indexing is on', async () => {
    const { sitemapEntries } = await import('./seo');
    const hotels = [
      { slug: 'baan-suan', updated_at: '2026-12-01T03:00:00Z' },
      { slug: 'no-date', updated_at: null },
      { slug: 'bad-date', updated_at: 'nope' },
      { slug: 'Bad Slug/../x', updated_at: null },
      { slug: 'home.at', updated_at: null },
    ];
    expect(sitemapEntries(false, 'https://example.com', hotels)).toEqual([]);
    expect(sitemapEntries(true, null, hotels)).toEqual([]);
    const pages = sitemapEntries(true, 'https://example.com', hotels);
    expect(pages.map((page) => page.url)).toEqual(['https://example.com/stay', 'https://example.com/stay/faq', 'https://example.com/stay/contact', 'https://example.com/stay/baan-suan', 'https://example.com/stay/no-date', 'https://example.com/stay/bad-date', 'https://example.com/stay/home.at']);
    expect(pages[3]?.lastModified).toEqual(new Date('2026-12-01T03:00:00Z'));
    expect(pages[4]?.lastModified).toBeUndefined();
    expect(pages[5]?.lastModified).toBeUndefined();
  });
  it('makes a plain description from stored text', async () => {
    const { plainDescription } = await import('./seo');
    expect(plainDescription('<p>โรงแรม&nbsp;ใกล้ตัวเมือง  เดินทางสะดวก <b>มีที่จอดรถ</b></p>', 'x')).toBe('โรงแรม ใกล้ตัวเมือง เดินทางสะดวก มีที่จอดรถ');
    expect(plainDescription('<script>alert(1)</script>', 'ข้อความสำรอง')).toBe('ข้อความสำรอง');
    expect(plainDescription(null, 'ข้อความสำรอง')).toBe('ข้อความสำรอง');
    const long = plainDescription('ก'.repeat(300), 'x');
    expect(long).toHaveLength(160);
    expect(long.endsWith('…')).toBe(true);
  });
});

describe('hotel slugs in addresses', () => {
  it('accepts the slugs the old system made and refuses anything that could leave the path', async () => {
    const { isHotelSlug } = await import('./seo');
    for (const slug of ['baan-suan', 'home.at', 'p2.pplushouse2', 'my_hotel', 'a', '7days']) expect(isHotelSlug(slug)).toBe(true);
    for (const slug of ['', '.hidden', '-x', '_x', 'a..b', '..', 'a/b', 'a b', 'UPPER', 'ไทย', 'a%2fb', 'x'.repeat(121)]) expect(isHotelSlug(slug)).toBe(false);
  });
});
