// ESLint flat configuration for accessibility rules
import jsxA11y from 'eslint-plugin-jsx-a11y';
import tsParser from '@typescript-eslint/parser';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';

export default [
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    // react/no-unknown-property and @typescript-eslint/no-namespace are
    // registered above for rule-name resolution only, not enabled -- so
    // ESLint would otherwise flag their disable-comments (meant for the
    // main eslint.config.js pass) as "unused" in this narrower a11y-only
    // run. Turned off here rather than in the main config, since the
    // directives ARE meaningfully used there.
    linterOptions: {
      reportUnusedDisableDirectives: 'off',
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      'jsx-a11y': jsxA11y,
      // Registered for rule-name resolution only -- not enabled here. Some
      // shared source files carry `eslint-disable-next-line react/...` /
      // `@typescript-eslint/...` comments meant for the main eslint.config.js
      // pass. Since this a11y config runs as its own separate ESLint
      // invocation over the same files, those rule IDs are otherwise
      // unresolvable here and ESLint errors with "Definition for rule
      // '...' was not found" -- registering the plugins (without adding
      // their rules below) fixes resolution without changing what this
      // a11y-only pass actually enforces.
      react,
      '@typescript-eslint': tseslint.plugin,
    },
    rules: {
      // Start with recommended rules but override problematic ones
      ...jsxA11y.configs.recommended.rules,
      
      // Disable rules that don't make sense for component libraries
      'jsx-a11y/html-has-lang': 'off', // Components don't render <html>
      'jsx-a11y/iframe-has-title': 'off', // Components don't typically render iframes
      
      // Core accessibility rules
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-role': 'error',
      'jsx-a11y/aria-unsupported-elements': 'error',
      'jsx-a11y/interactive-supports-focus': 'error',
      'jsx-a11y/label-has-associated-control': [
        'error',
        {
          labelComponents: ['Label'],
          labelAttributes: ['htmlFor'],
          controlComponents: ['Input', 'Select', 'Textarea'],
          assert: 'either',
          depth: 25,
        },
      ],
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
      
      // Design system component-specific adjustments
      'jsx-a11y/anchor-has-content': ['warn', {
        components: ['Link', 'a', 'PaginationLink'],
      }],
      'jsx-a11y/heading-has-content': ['error', {
        components: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      }],
      
      // Allow flexibility for design system components
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
      'jsx-a11y/no-static-element-interactions': 'off',
      'jsx-a11y/click-events-have-key-events': 'warn', // Warn instead of error for components
      'jsx-a11y/anchor-is-valid': ['error', {
        components: ['Link'],
        specialLink: ['hrefLeft', 'hrefRight'],
        aspects: ['invalidHref', 'preferButton'],
      }],
    },
    settings: {
      'jsx-a11y': {
        components: {
          // Map our custom components to their semantic equivalents
          Button: 'button',
          Input: 'input',
          Select: 'select',
          Textarea: 'textarea',
          Label: 'label',
          Link: 'a',
          Image: 'img',
          // Explicitly map navigation components
          PaginationLink: 'a',
          BreadcrumbLink: 'a',
          // Don't map heading/container components to avoid false positives
          AlertTitle: null,
          CardTitle: null,
          Avatar: null,
          Card: null,
          Alert: null,
        },
      },
    },
  },

  // Scoped false-positive suppressions.
  //
  // These primitives render a semantic heading/anchor element and forward the
  // consumer's content through the spread `children` prop (e.g. `<h3 {...props} />`).
  // The linter can't see runtime children, so `heading-has-content` /
  // `anchor-has-content` fire even though real usage always supplies content.
  //
  // We disable ONLY the affected rule for ONLY these files — every other a11y
  // rule still applies — rather than excluding the whole file from a11y linting.
  {
    files: ['src/alert.tsx', 'src/card.tsx', 'src/empty.tsx', 'src/typography.tsx'],
    rules: {
      'jsx-a11y/heading-has-content': 'off',
    },
  },
  {
    files: ['src/breadcrumb.tsx', 'src/pagination.tsx'],
    rules: {
      'jsx-a11y/anchor-has-content': 'off',
    },
  },
  // CommandList's scrollable wrapper needs tabIndex=0 so keyboard users can
  // reach and scroll it (the same pattern scroll-area.tsx uses on its Base UI
  // Viewport, which the rule doesn't flag only because it isn't a raw <div>).
  // `no-noninteractive-tabindex` has no exception for scrollable regions, so
  // it's disabled just for this file.
  // CarouselContent is a horizontally scrolling track: it needs tabIndex=0 so keyboard users can
  // focus it and use the arrow keys (and so axe's scrollable-region-focusable passes).
  {
    files: ['src/command.tsx', 'src/carousel.tsx'],
    rules: {
      'jsx-a11y/no-noninteractive-tabindex': 'off',
    },
  },
];
