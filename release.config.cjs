const rules = [
  { type: "feat", release: "minor", title: "✨ Features" },
  { type: "fix", release: "patch", title: "🐛 Bug Fixes" },
  { type: "perf", release: "patch", title: "💨 Performance Improvements" },
  { type: "refactor", release: "patch", title: "🔄 Code Refactors" },
  { type: "docs", release: "patch", title: "📚 Documentation" },
  { type: "chore", release: "patch", title: "🛠️ Other changes" },
];

// A hidden type appears in the notes only when the commit is breaking, and never triggers a release.
const noteOnlyTypes = [{ type: "build", title: "🏗️ Build", effect: "hidden" }];

const sections = [...rules, ...noteOnlyTypes];

const sortMap = Object.fromEntries(sections.map((rule, index) => [rule.title, index]));

/**
 * @type {import('semantic-release').GlobalConfig}
 */
module.exports = {
  branches: ["main", { name: "next", prerelease: "next" }],
  plugins: [
    [
      "@semantic-release/commit-analyzer",
      {
        preset: "conventionalcommits",
        releaseRules: [
          { breaking: true, release: "minor" },
          { revert: true, release: "patch" },
        ].concat(rules.map(({ type, release }) => ({ type, release }))),
      },
    ],
    [
      "@semantic-release/release-notes-generator",
      {
        preset: "conventionalcommits",
        presetConfig: {
          types: sections.map(({ type, title, effect }) => ({
            type,
            section: title,
            effect,
          })),
        },
        writerOpts: {
          commitGroupsSort: (a, z) => sortMap[a.title] - sortMap[z.title],
        },
      },
    ],
    "@semantic-release/npm",
    "@semantic-release/github",
  ],
};
