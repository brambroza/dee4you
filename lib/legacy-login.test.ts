import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { migrateLegacyLogin } from './legacy-login';

/**
 * Build a fake service-role client.
 * @param check answer of the password check
 * @param createError error returned when the account is created, if any
 * @returns the fake client and its spies
 */
function fakeAdmin(check: { data: unknown; error: unknown }, createError: unknown = null) {
  const eq = vi.fn().mockResolvedValue({ error: null });
  const del = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ delete: del }));
  const rpc = vi.fn().mockResolvedValue(check);
  const createUser = vi.fn().mockResolvedValue({ data: {}, error: createError });
  const client = { rpc, from, auth: { admin: { createUser } } } as unknown as SupabaseClient;
  return { client, rpc, createUser, from, eq };
}

describe('migrateLegacyLogin', () => {
  it('creates the account with the typed password and deletes the old hash', async () => {
    const fake = fakeAdmin({ data: true, error: null });
    await expect(migrateLegacyLogin(fake.client, 'a@example.test', 'oldpass')).resolves.toBe('migrated');
    expect(fake.rpc).toHaveBeenCalledWith('legacy_password_check', { p_email: 'a@example.test', p_password: 'oldpass' });
    expect(fake.createUser).toHaveBeenCalledWith({
      email: 'a@example.test',
      password: 'oldpass',
      email_confirm: true,
      app_metadata: { legacy_password: true },
    });
    expect(fake.from).toHaveBeenCalledWith('legacy_credentials');
    expect(fake.eq).toHaveBeenCalledWith('email', 'a@example.test');
  });

  it('rejects a wrong password without creating anything', async () => {
    const fake = fakeAdmin({ data: false, error: null });
    await expect(migrateLegacyLogin(fake.client, 'a@example.test', 'bad')).resolves.toBe('rejected');
    expect(fake.createUser).not.toHaveBeenCalled();
    expect(fake.from).not.toHaveBeenCalled();
  });

  it('rejects when the check itself fails', async () => {
    const fake = fakeAdmin({ data: null, error: { message: 'down' } });
    await expect(migrateLegacyLogin(fake.client, 'a@example.test', 'oldpass')).resolves.toBe('rejected');
    expect(fake.createUser).not.toHaveBeenCalled();
  });

  it('keeps the old hash when the new system refuses the password', async () => {
    const fake = fakeAdmin({ data: true, error: null }, { message: 'weak password' });
    await expect(migrateLegacyLogin(fake.client, 'a@example.test', '123')).resolves.toBe('unusable');
    expect(fake.from).not.toHaveBeenCalled();
  });
});
