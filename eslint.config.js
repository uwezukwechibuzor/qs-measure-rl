import tseslint from 'typescript-eslint';
import js from '@eslint/js';
import globals from 'globals';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'parseFloat',
          message: 'parseFloat is banned in src/; use BigInt arithmetic.',
        },
        {
          name: 'parseInt',
          message: 'parseInt is banned in src/; use BigInt arithmetic.',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'MemberExpression[object.name="Math"]',
          message: 'Math.* is not allowed in src/; use integer arithmetic.',
        },
        {
          selector: 'Literal[raw=/^[\\d_]*\\.[\\d_]+/]',
          message: 'Float literals are not allowed in src/; use integer mm and BigInt.',
        },
      ],
    },
  },
  {
    ignores: ['node_modules/**', 'dist/**', 'baselines/results/**'],
  },
);
