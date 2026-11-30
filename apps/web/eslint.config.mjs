import nx from '@nx/eslint-plugin';
import baseConfig, { presentational } from '../../eslint.config.mjs';

export default [
  ...baseConfig,
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      // Attribute selectors keep native landmarks, as in `<nav appMainNav>`.
      '@angular-eslint/component-selector': [
        'error',
        [
          { type: 'element', prefix: 'app', style: 'kebab-case' },
          { type: 'attribute', prefix: 'app', style: 'camelCase' },
        ],
      ],
    },
  },
  presentational({ files: ['src/app/shell/**/*.ts'] }),
  {
    files: ['**/*.html'],
    // Override or add rules here
    rules: {},
  },
];
