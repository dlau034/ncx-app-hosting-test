export default [{ ignores: ['dist/**', 'node_modules/**', '.release/**', 'output/**', '.playwright-cli/**'] }, {
  files: ['**/*.{js,jsx,mjs}'],
  languageOptions: {
    ecmaVersion: 'latest', sourceType: 'module',
    parserOptions: { ecmaFeatures: { jsx: true } },
    globals: { document: 'readonly', window: 'readonly', ResizeObserver: 'readonly', console: 'readonly', process: 'readonly', URL: 'readonly', Buffer: 'readonly', __APP_VERSION__: 'readonly' }
  },
  rules: { 'no-undef': 'error', 'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]', argsIgnorePattern: '^_' }], 'no-unreachable': 'error', 'no-constant-condition': 'error', 'eqeqeq': 'error' }
}];
