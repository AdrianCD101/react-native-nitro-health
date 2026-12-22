import { defineConfig } from "oxfmt";

export default defineConfig({
  singleQuote: false,
  semi: true,
  printWidth: 100,
  sortImports: true,
  tabWidth: 2,
  useTabs: false,
  ignorePatterns: [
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
  ],
});
