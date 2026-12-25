import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['scripts/**/*.test.ts', 'lib/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['scripts/legacy-import/**/*.ts', 'lib/*.ts'],
      exclude: ['scripts/legacy-import/main.ts', 'scripts/legacy-import/upload-media.ts', 'scripts/**/*.test.ts', 'lib/**/*.test.ts', 'lib/auth.ts', 'lib/notify.ts', 'lib/inbox.ts', 'lib/payment-qr.ts', 'lib/public-booking.ts', 'lib/stay-photo.ts', 'lib/avatar.ts'],
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 70 },
    },
  },
});
