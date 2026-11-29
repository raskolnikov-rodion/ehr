import nx from '@nx/eslint-plugin';
import baseConfig from '../../../eslint.config.mjs';

export default [
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  ...baseConfig,
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'ehr',
          style: 'camelCase',
        },
      ],
      // Elements for self-contained pieces (`ehr-icon`); attributes for
      // components that style a native element and keep its semantics
      // (`section[ehrPanel]`, `legend[ehrStepLabel]`).
      '@angular-eslint/component-selector': [
        'error',
        [
          { type: 'element', prefix: 'ehr', style: 'kebab-case' },
          { type: 'attribute', prefix: 'ehr', style: 'camelCase' },
        ],
      ],
    },
  },
  {
    files: ['**/*.html'],
    // Override or add rules here
    rules: {},
  },
];
