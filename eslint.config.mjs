import nx from '@nx/eslint-plugin';

const PRESENTATIONAL_HINT =
  'Only containers inject services or use @org/data (see docs/ADR/0004). Take data through inputs and report actions through outputs, or list a new container in the project ESLint config.';

/**
 * Keeps services out of presentational components. ESLint sees files, not
 * roles, so everything in `files` is presentational except `containers`.
 */
export const presentational = ({ files, containers = [] }) => ({
  files,
  ignores: ['**/*.spec.ts', ...containers],
  rules: {
    '@typescript-eslint/no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: '@angular/core',
            importNames: ['inject'],
            message: PRESENTATIONAL_HINT,
          },
          {
            name: '@org/data',
            allowTypeImports: true,
            message: PRESENTATIONAL_HINT,
          },
        ],
      },
    ],
    'no-restricted-syntax': [
      'error',
      {
        // Constructor injection.
        selector:
          "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive)$/]) > ClassBody > MethodDefinition[kind='constructor'] > FunctionExpression > .params",
        message: PRESENTATIONAL_HINT,
      },
    ],
  },
});

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: [
      '**/dist',
      '**/vite.config.*.timestamp*',
      '**/vitest.config.*.timestamp*',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$'],
          depConstraints: [
            {
              sourceTag: 'scope:shared',
              onlyDependOnLibsWithTags: ['scope:shared'],
            },
            {
              sourceTag: 'scope:web',
              onlyDependOnLibsWithTags: ['scope:web', 'scope:shared'],
            },
            {
              sourceTag: 'scope:api',
              onlyDependOnLibsWithTags: ['scope:api', 'scope:shared'],
            },
            {
              sourceTag: 'type:data',
              onlyDependOnLibsWithTags: ['type:data'],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: ['type:ui'],
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    // Override or add rules here
    rules: {},
  },
];
