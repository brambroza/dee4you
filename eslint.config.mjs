import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

/** ESLint setup: Next.js core web vitals rules plus TypeScript rules. */
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // A leading underscore marks a value that is taken out on purpose.
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
    },
  },
  globalIgnores([
    // Build output; `.next-*` are the extra build folders of NEXT_DIST_DIR.
    '.next/**',
    '.next-*/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    // Legacy system copy and its data: reference only, never linted.
    'wwwroot/**',
    'dbold/**',
    'supabase/**',
  ]),
]);

export default eslintConfig;
