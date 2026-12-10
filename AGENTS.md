## Agent skills

### Issue tracker

Issues live in GitHub Issues for AdrianCD101/react-native-nitro-health, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default triage label names (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Skills

- `build-nitro-modules`: a `*.nitro.ts` spec, `nitro.json`, or a native `Hybrid*` file.
- `api-design`: anything consumers call: `src/NitroHealth.ts` and the public types in `src/`.
- `swift` and `swift-api-design-guidelines-skill`: Swift in `ios/`.
- `kotlin`: Kotlin in `android/`.

## Releasing

Releases use semantic-release, not release-it. See `docs/agents/release.md`.
