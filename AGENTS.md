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

## Working rules

- Usage docs are the site in `website/`. A change consumers can see updates its page in
  `website/content/docs/`; `website/AGENTS.md` has the rules.
- Writing or editing code: keep comments minimal per `CODING_STANDARDS.md` ("Comments"):
  doc-comment the public API; internal code stays bare unless a single line states a non-obvious why.
- Auditing, triaging, or filing a finding: apply `CODING_STANDARDS.md` ("Worth fixing"): only
  findings with a real-app repro become issues; report the rest as gaps.

## Releasing

Releases use semantic-release, not release-it. See `docs/agents/release.md`.
