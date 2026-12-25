module.exports = {
  preset: "@react-native/jest-preset",
  testPathIgnorePatterns: [String.raw`\.harness\.`, "/__tests__/support/"],
  moduleNameMapper: {
    "^react-native-nitro-health/jest/mock$": "<rootDir>/../jest/mock.js",
    // The published mock loads the built class, and lib/ may be missing or stale here.
    "^\\.\\./lib/commonjs/HealthError$": "<rootDir>/../src/HealthError.ts",
    "^react-native-nitro-health/jest/setup$": "<rootDir>/../jest/setup.js",
  },
};
