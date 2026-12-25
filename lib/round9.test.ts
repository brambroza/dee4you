import { describe, expect, it, vi } from 'vitest';
import { CAPTCHA_VERIFY_URL, captchaMode, captchaSiteKey, verifyCaptcha } from './captcha';
import { LIMITS, allowRequest, clientKey, isHoneypotFilled } from './guard';
import { codeFromError, messageFor } from './messages';
import { PASSWORD_GATE_PAGE, isGateFreePath, mustChangePassword, passwordGateRedirect } from './password-gate';
import { SCHEDULER_JOBS, schedulerHealth, schedulerProblems, type SchedulerJob } from './scheduler';

const on = { siteKey: 'site', secretKey: 'secret' };

/**
 * Make a fetch stand-in that answers with the given body.
 * @param body JSON body
 * @param ok HTTP success flag
 * @returns mocked fetch
 */
function answer(body: unknown, ok = true) {
  return vi.fn(async () => ({ ok, json: async () => body }) as Response);
}

describe('captcha configuration', () => {
  it('is off without keys, on with both and broken with one', () => {
    expect(captchaMode({})).toBe('off');
    expect(captchaMode({ siteKey: ' ', secretKey: '' })).toBe('off');
    expect(captchaMode(on)).toBe('on');
    expect(captchaMode({ siteKey: 'site' })).toBe('broken');
    expect(captchaMode({ secretKey: 'secret' })).toBe('broken');
  });
  it('hands the site key to the page only when on', () => {
    expect(captchaSiteKey(on)).toBe('site');
    expect(captchaSiteKey({ siteKey: 'site' })).toBeNull();
    expect(captchaSiteKey({})).toBeNull();
  });
});

describe('captcha check', () => {
  it('lets every request through when off and none when broken', async () => {
    const fetcher = answer({ success: true });
    expect(await verifyCaptcha(null, {}, fetcher)).toBe(true);
    expect(await verifyCaptcha('token', { siteKey: 'site' }, fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('refuses a missing or oversized token without calling the service', async () => {
    const fetcher = answer({ success: true });
    expect(await verifyCaptcha(null, on, fetcher)).toBe(false);
    expect(await verifyCaptcha('', on, fetcher)).toBe(false);
    expect(await verifyCaptcha('x'.repeat(2049), on, fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('sends only the secret and the token, and accepts a confirmed token', async () => {
    const fetcher = answer({ success: true });
    expect(await verifyCaptcha('token', on, fetcher)).toBe(true);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(CAPTCHA_VERIFY_URL);
    expect(init.method).toBe('POST');
    expect([...(init.body as URLSearchParams).entries()]).toEqual([
      ['secret', 'secret'],
      ['response', 'token'],
    ]);
  });
  it('refuses when the service says no, fails or cannot be reached', async () => {
    expect(await verifyCaptcha('token', on, answer({ success: false }))).toBe(false);
    expect(await verifyCaptcha('token', on, answer({ success: 'true' }))).toBe(false);
    expect(await verifyCaptcha('token', on, answer({ success: true }, false))).toBe(false);
    expect(await verifyCaptcha('token', on, vi.fn(async () => Promise.reject(new Error('down'))))).toBe(false);
  });
});

describe('request limits', () => {
  /**
   * Headers stand-in.
   * @param values header values by lower-case name
   * @returns reader
   */
  const headers = (values: Record<string, string>) => ({ get: (name: string) => values[name] ?? null });
  it('takes the first forwarded address, then the real address', () => {
    expect(clientKey(headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }))).toBe('203.0.113.7');
    expect(clientKey(headers({ 'x-real-ip': '2001:DB8::1' }))).toBe('2001:db8::1');
    expect(clientKey(headers({}))).toBe('unknown');
  });
  it('does not trust a value that is not an address', () => {
    expect(clientKey(headers({ 'x-forwarded-for': "'; drop table x" }))).toBe('unknown');
    expect(clientKey(headers({ 'x-forwarded-for': 'a'.repeat(100) }))).toBe('unknown');
  });
  it('spots a filled hidden field', () => {
    expect(isHoneypotFilled('http://spam.example')).toBe(true);
    expect(isHoneypotFilled('  ')).toBe(false);
    expect(isHoneypotFilled(null)).toBe(false);
  });
  it('asks the database with the limits of the bucket and refuses on error', async () => {
    const rpc = vi.fn(async () => ({ data: true, error: null }));
    expect(await allowRequest({ rpc } as never, 'public-book', '203.0.113.7')).toBe(true);
    expect(rpc).toHaveBeenCalledWith('rate_limit_hit', { p_bucket: 'public-book', p_key: '203.0.113.7', p_limit: LIMITS['public-book'].limit, p_window_seconds: LIMITS['public-book'].seconds });
    expect(await allowRequest({ rpc: vi.fn(async () => ({ data: false, error: null })) } as never, 'public-find', 'k')).toBe(false);
    expect(await allowRequest({ rpc: vi.fn(async () => ({ data: null, error: { message: 'down' } })) } as never, 'password-link', 'k')).toBe(false);
  });
  it('has a Thai message for each refusal', () => {
    for (const code of ['public/captcha', 'public/rate-limited', 'auth/rate-limited', 'auth/same-password']) {
      expect(codeFromError(code)).toBe(code);
      expect(messageFor(code)).not.toBe(messageFor('unknown'));
    }
  });
});

describe('forced password change', () => {
  const legacy = { app_metadata: { legacy_password: true } };
  it('applies only to accounts marked with the old password', () => {
    expect(mustChangePassword(legacy)).toBe(true);
    expect(mustChangePassword({ app_metadata: { legacy_password: false } })).toBe(false);
    expect(mustChangePassword({ app_metadata: { legacy_password: 'true' } })).toBe(false);
    expect(mustChangePassword({ app_metadata: null })).toBe(false);
    expect(mustChangePassword({})).toBe(false);
    expect(mustChangePassword(null)).toBe(false);
  });
  it('keeps the password form, sign-out and public pages open', () => {
    for (const path of ['/auth/set-password', '/auth/signout', '/stay', '/stay/some-hotel', '/robots.txt', '/sitemap.xml']) expect(isGateFreePath(path)).toBe(true);
    for (const path of ['/', '/bookings', '/admin', '/hotel', '/account', '/api/inbox', '/auth', '/stayx', '/login']) expect(isGateFreePath(path)).toBe(false);
  });
  it('sends every other page to the password form', () => {
    expect(passwordGateRedirect(legacy, '/')).toBe(PASSWORD_GATE_PAGE);
    expect(passwordGateRedirect(legacy, '/admin/bookings')).toBe(PASSWORD_GATE_PAGE);
    expect(passwordGateRedirect(legacy, '/auth/set-password')).toBeNull();
    expect(passwordGateRedirect({ app_metadata: {} }, '/')).toBeNull();
    expect(passwordGateRedirect(null, '/')).toBeNull();
  });
});

describe('scheduler status', () => {
  const now = new Date('2027-01-10T05:00:00Z');
  /**
   * Build a job row.
   * @param patch fields to change
   * @returns job
   */
  const job = (patch: Partial<SchedulerJob>): SchedulerJob => ({ job_name: 'expire-unpaid-bookings', schedule: '*/5 * * * *', active: true, last_run: '2027-01-10T04:55:00Z', last_status: 'succeeded', ...patch });
  it('judges a job from its last run', () => {
    expect(schedulerHealth(job({}), now)).toBe('ok');
    expect(schedulerHealth(job({ active: false }), now)).toBe('off');
    expect(schedulerHealth(job({ last_run: null, last_status: null }), now)).toBe('waiting');
    expect(schedulerHealth(job({ last_status: 'failed' }), now)).toBe('failed');
    expect(schedulerHealth(job({ last_run: '2027-01-10T04:00:00Z' }), now)).toBe('late');
    expect(schedulerHealth(job({ last_run: 'nonsense' }), now)).toBe('late');
    expect(schedulerHealth(job({ job_name: 'close-past-stays', last_run: '2027-01-09T17:05:00Z' }), now)).toBe('ok');
    expect(schedulerHealth(job({ job_name: 'other', last_run: '2027-01-09T17:05:00Z' }), now)).toBe('ok');
  });
  it('lists missing, late and failed jobs', () => {
    expect(schedulerProblems([], now)).toEqual(Object.keys(SCHEDULER_JOBS));
    const all = Object.keys(SCHEDULER_JOBS).map((name) => job({ job_name: name }));
    expect(schedulerProblems(all, now)).toEqual([]);
    expect(schedulerProblems([job({ last_status: 'failed' }), job({ job_name: 'close-past-stays', last_run: null }), job({ job_name: 'housekeeping', active: false })], now)).toEqual(['expire-unpaid-bookings', 'housekeeping']);
  });
});
