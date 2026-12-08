import { propertyGroups } from 'stylelint-config-clean-order';

export default {
  extends: [
    'stylelint-config-standard',
    'stylelint-config-clean-order',
    '@stylistic/stylelint-plugin/recommended',
  ],
  rules: {
    'no-empty-source': null,
    'selector-class-pattern': null,
    'at-rule-no-unknown': null,
    'no-descending-specificity': null,
    'order/properties-order': [
      propertyGroups.map(properties => ({
        noEmptyLineBetween: true,
        emptyLineBefore: 'never',
        properties,
      })),
      {
        severity: 'warning',
        unspecified: 'bottomAlphabetical',
      },
    ],
    '@stylistic/indentation': 2,
    '@stylistic/scss/indentation': 2,
    '@stylistic/at-rule-name-space-after': 'always-single-line',
    '@stylistic/scss/at-rule-name-space-after': 'always-single-line',
    '@stylistic/color-hex-case': 'upper',
    '@stylistic/scss/color-hex-case': 'upper',
    '@stylistic/string-quotes': 'single',
    '@stylistic/scss/string-quotes': 'single',
    '@stylistic/block-closing-brace-newline-after': ['always', { ignoreAtRules: ['if', 'else'] }],
    '@stylistic/scss/block-closing-brace-newline-after': ['always', { ignoreAtRules: ['if', 'else'] }],
  },
  overrides: [
    {
      files: ['**/*.scss'],
      extends: ['stylelint-config-standard-scss'],
      rules: {
        'at-rule-empty-line-before': [
          'always',
          {
            except: ['blockless-after-blockless', 'first-nested'],
            ignore: ['after-comment'],
            ignoreAtRules: ['if', 'else'],
          },
        ],
        'scss/dollar-variable-empty-line-before': null,
      },
    },
  ],
};
