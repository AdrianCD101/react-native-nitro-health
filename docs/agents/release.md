# Releasing

- The Release workflow runs only when started by hand: `gh workflow run release.yml --ref main`. A push publishes nothing.
- semantic-release picks the version from Conventional Commits since the last tag. `feat` bumps the minor version; `fix`, `perf`, `refactor`, `docs` and `chore` bump the patch version.
- While the package is 0.x, a `!` or `BREAKING CHANGE` footer bumps the **minor** version. 1.0.0 is cut on purpose: change the breaking rule in `release.config.cjs` back to `major` before that release.
- Tags only. `main` is protected, so semantic-release pushes no release commit and writes no `CHANGELOG.md` (#102). `package.json` stays at `0.1.0`; the real version lives in git tags and the release notes on GitHub Releases.
- npm publishes through trusted publishing (OIDC) with provenance, with no token (#103). That needs npm 11.5.1 or later (#104). The workflow uses Node 26 because semantic-release 26 requires Node 26.13 or later.
- `release.config.cjs` also lists a `next` prerelease branch, which doesn't exist today.
