export default {
  '**/*.{ts,tsx,js,jsx,mjs,cjs,html,scss,css,json,md,yml,yaml}':
    'prettier --write',
  '*.{ts,tsx,js,jsx,mjs,html}':
    'eslint --flag v10_config_lookup_from_file --no-warn-ignored --max-warnings=0',
  '*.scss': 'stylelint',
};
