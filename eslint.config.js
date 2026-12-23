import vue from 'eslint-plugin-vue'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results']),
  tseslint.configs.recommended,
  vue.configs['flat/essential'],
  { files: ['**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } } },
  { rules: { 'vue/multi-word-component-names': 'off', 'max-lines': ['error', { max: 300, skipBlankLines: true }] } },
  {
    files: ['src/**/*.{ts,vue}'],
    ignores: ['src/modules/*/adapters/**', 'src/shared/lib/supabase.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@supabase/*',
                '@/shared/lib/supabase',
                '**/*.supabase.adapter',
                '**/*.sample.adapter',
                '**/*.sample-data',
              ],
              message: 'Use the module adapter instead.',
            },
          ],
        },
      ],
    },
  },
)
