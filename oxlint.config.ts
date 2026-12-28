import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

const moduleMockMessage = "Inject a fake through a real seam instead of mocking a module.";

const hermesBans = [
  {
    property: "toSorted",
    message:
      "Hermes has no toSorted before React Native 0.89, and this library supports any react-native version. Sort a copy: [...x].sort().",
  },
  {
    property: "toReversed",
    message:
      "Hermes has no toReversed before React Native 0.89, and this library supports any react-native version. Reverse a copy: [...x].reverse().",
  },
  {
    property: "toSpliced",
    message:
      "Hermes has no toSpliced before React Native 0.89, and this library supports any react-native version. Splice a copy: [...x].splice().",
  },
];

// Tests inject fakes through real seams instead of replacing modules.
const moduleMockBans = [
  { object: "jest", property: "mock", message: moduleMockMessage },
  { object: "jest", property: "doMock", message: moduleMockMessage },
  { object: "jest", property: "unstable_mockModule", message: moduleMockMessage },
  { object: "vi", property: "mock", message: moduleMockMessage },
  { object: "vi", property: "doMock", message: moduleMockMessage },
];

export default defineConfig({
  extends: [cloudflare],
  // Oxlint reads env and ignorePatterns from the root config only, not from extends.
  env: cloudflare.env,
  // extends brings the preset's plugins; this adds jest.
  plugins: ["jest"],
  settings: {
    react: {
      version: "19.3.0",
    },
  },
  globals: {
    __DEV__: "readonly",
  },
  ignorePatterns: [
    ...(cloudflare.ignorePatterns ?? []),
    "node_modules/**",
    "lib/**",
    "example/ios/Pods/**",
    "example/android/build/**",
    "nitrogen/generated/**",
    ".agent/**",
    ".agents/**",
    ".claude/**",
    ".codex/**",
    ".continue/**",
    ".cursor/**",
    ".gemini/**",
    ".opencode/**",
    ".pi/**",
    ".roo/**",
    ".windsurf/**",
    // The docs site is a Next.js app with its own typecheck.
    "website/**",
  ],
  rules: {
    // Repository rules, as in the other React Native repos. The preset doesn't set them.
    "default-param-last": "error",
    "no-else-return": "error",
    "no-lonely-if": "error",
    "no-param-reassign": "error",
    "no-restricted-properties": ["error", ...hermesBans, ...moduleMockBans],
    "no-void": ["error", { allowAsStatement: true }],
    "prefer-template": "error",
    "react/invariant": "warn",
    "react/no-array-index-key": "error",
    "react/no-danger": "error",
    "react/no-deriving-state-in-effects": "error",
    "react/rule-suppression": "error",
    "react/self-closing-comp": "error",
    "react/todo": "error",
    "typescript/no-inferrable-types": "error",
    "typescript/prefer-enum-initializers": "error",
    "typescript/prefer-nullish-coalescing": ["error", { ignorePrimitives: { string: true } }],
    "typescript/require-await": "error",
    "unicorn/no-array-for-each": "error",
    // Stricter than the preset, which lets unused arguments, named function callbacks and await on
    // an array of promises mixed with values through. A _ prefix doesn't exempt a name, but
    // properties dropped with a rest sibling ({ a, ...rest }) may go unused. The fix option is the
    // preset's, so --fix still removes unused imports.
    "no-unused-vars": [
      "error",
      { ignoreRestSiblings: true, fix: { imports: "safe-fix", variables: "off" } },
    ],
    "prefer-arrow-callback": "error",
    // The preset's key for this rule, so this value replaces its allowMixedPromiseArrays option.
    "@typescript-eslint/await-thenable": "error",
    // Metro can't bundle top-level await, so React Native modules can't follow this rule.
    "unicorn/prefer-top-level-await": "off",
    // oxlint's correctness and suspicious categories. The preset turns categories off, so the
    // rules are named here to keep those checks.
    "block-scoped-var": "error",
    "import/default": "error",
    "import/namespace": "error",
    "import/no-absolute-path": "error",
    "import/no-empty-named-blocks": "error",
    "import/no-named-as-default": "error",
    "no-caller": "error",
    "no-extend-native": "error",
    "no-iterator": "error",
    "no-new": "error",
    "no-shadow": "error",
    "no-unassigned-vars": "error",
    "no-unmodified-loop-condition": "error",
    "no-unneeded-ternary": "error",
    "no-useless-concat": "error",
    "no-useless-constructor": "error",
    "oxc/bad-array-method-on-arguments": "error",
    "oxc/bad-match-all-arg": "error",
    "oxc/erasing-op": "error",
    "oxc/no-async-endpoint-handlers": "error",
    "oxc/no-this-in-exported-function": "error",
    "oxc/only-used-in-recursion": "error",
    "react/capitalized-calls": "error",
    "react/exhaustive-effect-dependencies": "error",
    "react/forward-ref-uses-ref": "error",
    "react/hooks": "error",
    "react/iframe-missing-sandbox": "error",
    "react/memo-dependencies": "error",
    "react/no-did-mount-set-state": "error",
    "react/no-did-update-set-state": "error",
    "react/no-namespace": "error",
    "react/no-this-in-sfc": "error",
    "react/no-unsafe": "error",
    "react/no-unstable-nested-components": "error",
    "react/no-will-update-set-state": "error",
    "react/style-prop-object": "error",
    "react/void-use-memo": "error",
    "typescript/consistent-return": "error",
    "typescript/no-base-to-string": "error",
    "typescript/no-extraneous-class": "error",
    "typescript/no-generated-empty-object-type": "error",
    "typescript/no-implied-eval": "error",
    "typescript/no-meaningless-void-operator": "error",
    "typescript/no-redundant-type-constituents": "error",
    "typescript/no-this-alias": "error",
    "typescript/no-unnecessary-boolean-literal-compare": "error",
    "typescript/no-unnecessary-template-expression": "error",
    "typescript/no-unnecessary-type-arguments": "error",
    "typescript/no-unnecessary-type-conversion": "error",
    "typescript/no-unnecessary-type-parameters": "error",
    "typescript/no-unsafe-enum-assignment": "error",
    "typescript/no-unsafe-enum-comparison": "error",
    "typescript/no-useless-default-assignment": "error",
    "typescript/no-useless-empty-export": "error",
    "typescript/restrict-template-expressions": "error",
    "unicorn/no-accessor-recursion": "error",
    "unicorn/no-await-in-promise-methods": "error",
    "unicorn/no-confusing-array-with": "error",
    "unicorn/no-empty-file": "error",
    "unicorn/no-instanceof-builtins": "error",
    "unicorn/no-new-array": "error",
    "unicorn/no-single-promise-in-promise-methods": "error",
    "unicorn/no-thenable": "error",
    "unicorn/no-unnecessary-await": "error",
    "unicorn/no-useless-error-capture-stack-trace": "error",
    "unicorn/no-useless-fallback-in-spread": "error",
    "unicorn/no-useless-length-check": "error",
    "unicorn/prefer-add-event-listener": "error",
    "unicorn/prefer-string-starts-ends-with": "error",
    "unicorn/require-module-specifiers": "error",
    "unicorn/require-post-message-target-origin": "error",
    "oxc/no-accumulating-spread": "error",
    // Catch clauses name the error `error`, the rule's default and this repo's convention.
    "unicorn/catch-error-name": "error",
  },
  overrides: [
    {
      files: ["example/__tests__/**", "jest/**"],
      env: {
        jest: true,
      },
      rules: {
        "jest/no-focused-tests": "error",
        "jest/no-disabled-tests": "error",
        "jest/valid-expect": "error",
        "jest/no-standalone-expect": "error",
        "jest/no-identical-title": "error",
        "jest/no-conditional-expect": "error",
        "jest/expect-expect": "error",
        "jest/no-commented-out-tests": "error",
        "jest/no-export": "error",
        "jest/prefer-snapshot-hint": "error",
        "jest/require-to-throw-message": "error",
        "jest/valid-describe-callback": "error",
        "jest/valid-expect-in-promise": "error",
        "jest/valid-title": "error",
        // Off here, as before the preset: the published mock's types (jest/mock.d.ts) and some test
        // fakes return unknown.
        "quality/no-unknown-returns": "off",
      },
    },
    {
      // The Jest suites mock react-native-nitro-modules (App.test.tsx mocks this package), and
      // jest/setup.js registers the published mock for consumers. The Hermes bans stay, because
      // the *.harness.ts suites here run on device.
      files: ["example/__tests__/**", "jest/**"],
      rules: {
        "no-restricted-properties": ["error", ...hermesBans],
      },
    },
    {
      // The preset relaxes these in tests. They stay on, so tests are typed as strictly as src.
      files: [
        "**/*.{test,spec,integration,e2e}.{ts,tsx,mts,cts}",
        "**/__tests__/**/*.{ts,tsx,mts,cts}",
      ],
      rules: {
        "typescript/no-explicit-any": "error",
        "typescript/no-unsafe-argument": "error",
        "typescript/no-unsafe-assignment": "error",
        "typescript/no-unsafe-member-access": "error",
      },
    },
    {
      // This code runs on Hermes, and React Native doesn't provide these Node globals. The
      // preset's node env defines them and turns no-undef off for TypeScript, so they're named here.
      files: ["src/**", "example/App.tsx", "example/healthPermissions.ts", "example/index.js"],
      rules: {
        "no-restricted-globals": [
          "error",
          { name: "Buffer", message: "Hermes has no Buffer. Use ArrayBuffer or Uint8Array." },
          { name: "__dirname", message: "A Metro bundle has no __dirname at runtime." },
          { name: "__filename", message: "A Metro bundle has no __filename at runtime." },
        ],
      },
    },
    {
      // CommonJS on purpose: Babel, Metro, Jest, semantic-release and the React Native CLI load
      // these with require. This package has no "type": "module", so consumers' Jest loads
      // jest/*.js and node runs the codegen scripts as CommonJS too.
      files: ["**/*.cjs", "**/*.config.js", "jest/*.js", "post-script.js", "verify-codegen.js"],
      rules: {
        "typescript/no-require-imports": "off",
      },
    },
    {
      // Repository scripts run in Node and report through the console.
      files: ["scripts/**", "post-script.js", "verify-codegen.js"],
      rules: {
        "no-console": "off",
      },
    },
    {
      // A Nitro spec declares each HybridObject's or HybridView's methods as an interface that
      // extends a Nitro base type, and nitrogen reads that interface by name. It stays empty until
      // its first method is added.
      files: ["**/*.nitro.ts"],
      rules: {
        "typescript/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
      },
    },
    {
      // React Native drops the promise an async onPress returns, so each handler must catch its
      // own rejections. The preset README suggests this for JSX.
      files: ["**/*.tsx"],
      rules: {
        "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
      },
    },
    {
      // The empty export makes this published declaration file a module.
      files: ["jest/setup.d.ts"],
      rules: {
        "unicorn/require-module-specifiers": "off",
      },
    },
    {
      // The example app isn't shipped and doesn't run React Compiler, whose rules flag its try blocks.
      files: ["example/**"],
      rules: {
        "react/todo": "off",
        "react/invariant": "off",
      },
    },
  ],
});
