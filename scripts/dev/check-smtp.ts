/**
 * Diagnose the mail server saved in the notification settings: tries to
 * connect and sign in on ports 25, 587 and 465 and prints what the server
 * answers. Sends no mail and prints no password.
 *
 * Needs SMTP_DIAG_DB (connection string of the database that holds the settings).
 */
import { execFileSync } from 'node:child_process';
import nodemailer from 'nodemailer';

/**
 * Read one value from the database.
 * @param sql query that returns one value
 * @returns the value, trimmed
 */
function one(sql: string): string {
  return execFileSync('psql', [process.env.SMTP_DIAG_DB ?? '', '-Atc', sql], { encoding: 'utf8' }).trim();
}

/** Try each port and report. */
async function main(): Promise<void> {
  if (!process.env.SMTP_DIAG_DB) throw new Error('Set SMTP_DIAG_DB');
  const host = one('select smtp_host from notification_settings');
  const user = one('select smtp_user from notification_settings');
  const pass = one('select smtp_password from notification_secrets');
  const saved = one('select smtp_port from notification_settings');
  console.log(`host ${host}, saved port ${saved}, user set: ${user !== ''}, password set: ${pass !== ''}`);
  for (const port of [25, 587, 465]) {
    for (const withAuth of [false, true]) {
      const transport = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: withAuth ? { user, pass } : undefined,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000,
      });
      try {
        await transport.verify();
        console.log(`port ${port} ${withAuth ? 'with sign-in' : 'connect only'}: OK`);
      } catch (error) {
        const e = error as { code?: string; responseCode?: number; response?: string; command?: string; message?: string };
        const text = String(e.response ?? e.message ?? '').replaceAll(pass || '\u0000', '***').slice(0, 160);
        console.log(`port ${port} ${withAuth ? 'with sign-in' : 'connect only'}: FAIL code=${e.code ?? ''} smtp=${e.responseCode ?? ''} at=${e.command ?? ''} | ${text}`);
        if (!withAuth) break;
      } finally {
        transport.close();
      }
    }
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
