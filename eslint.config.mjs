// ESLint بس على ملفات الـJS المكتوبة بإيد (www/js وملفات الاختبارات).
// www/index.html عملاق ومولَّد، فمش بنمرره على ESLint.
import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'android/**',
      'node_modules/**',
      'www/vendor/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  {
    files: ['www/js/**/*.js'],
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser },
    },
    rules: {
      ...js.configs.recommended.rules,
      // كود قديم مكتوب قبل ما نضيف ESLint: ننبّه عليه دلوقتي بدل ما نكسّر الـCI
      'no-unused-vars': 'warn',
      'no-empty': 'warn',
    },
  },
  {
    files: ['tests/**/*.mjs', '*.mjs'],
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      // ملفات الاختبار بتحتوي على كود بيتنفّذ جوه المتصفح كمان (page.evaluate)
      globals: { ...globals.node, ...globals.browser },
    },
  },
];
