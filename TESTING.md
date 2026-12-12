# Testing

Codex Multi uses Vitest for behavior tests and TypeScript's compiler
for static checks. The tests use temporary directories and fake credentials;
they never read or print the developer's real tokens.

## Run everything

```bash
npm run verify
```

That command runs:

1. the atomic replacement source audit
2. `tsc --noEmit`
3. all Vitest tests
4. the production bundle
5. a bundled CLI version smoke test

The CI security job also runs `npm audit --audit-level=moderate`, including dev
dependencies. Run `npm audit` locally when checking current advisories.
Development checks use Node 22 and 24. The distributed CLI targets Node 18+.

## Codex compatibility

Local checks on Apple silicon on December 12, 2026 used these builds.

| Distribution | CLI version | Checks passed |
| --- | --- | --- |
| [Stable Codex CLI](https://github.com/openai/codex/releases/tag/rust-v0.177.3) | 0.177.3 | Native smoke suite |
| [ChatGPT for macOS](https://persistent.oaistatic.com/codex-app-prod/appcast.xml) 26.1209.32027 | 0.177.3 | Native smoke suite and temporary alias creation, sync, doctor and removal |
| ChatGPT for macOS 26.1204.51411 | 0.176.0-alpha.10 | Native smoke suite |

The compatibility workflow runs against `@openai/codex@latest` on pull
requests, weekly and on demand. For local testing against ChatGPT on macOS,
use the executable inside the official app bundle.

```sh
CODEX_MULTI_CODEX_BIN="/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex" \
  npm run test:native-cli
```

The desktop checks cover its CLI backend and app-server protocol. Temporary
alias checks use the app's metadata and icon with system registration disabled.
These checks exclude graphical sign-in, live Cloud jobs and connector consent.

With the official CLI installed, run `npm run test:native-cli` after a Codex
upgrade. It builds the manager, creates a profile by passing a synthetic API
key over stdin, runs doctor and checks the generated Unix launcher. It exercises
login status, Cloud option parsing, named config profiles, help and completion against the installed
binary. A loopback Responses fixture records the input of each turn. Two
profiles exercise same-ID resume, the ChatGPT account mismatch, native fork,
and a round trip through the desktop app-server protocol. The test checks the
previous messages are present and repeated launches preserve the generated
config. All profiles and credentials are synthetic. Set `CODEX_MULTI_CODEX_BIN`
to run the same tests against the CLI bundled with the desktop app. This
exercises its backend without opening an Electron window.

Optional local SAST uses reviewed repository rules without registry downloads:

```bash
semgrep scan --config scripts/audit/security.semgrep.yml --metrics=off \
  --disable-version-check --oss-only --no-git-ignore src
```

These four focused rules supplement manual review and behavior tests. They do
not replace the credential-isolation or native lifecycle checks.

Run `node scripts/benchmark/icons.mjs <baseline-ref>` to compare the current icon
pipeline with a Git revision (defaults to `HEAD`). It checks identical output and
reports alternating before/after medians for a generated 1024px icon; it does not
launch the desktop app or measure its rendering performance.

## Version and release checks

Use `npm version <version> --no-git-tag-version` for a version bump. The npm
`version` lifecycle hook runs all verification and `npm pack --dry-run` after
updating package metadata. Update the source version fallback and changelog in
the same change. For direct metadata edits, run `npm run version` explicitly.

Publishing is a separate step: create the matching `v<version>` GitHub Release
to run `.github/workflows/release.yml`, or use authenticated `npm publish`.
The workflow supports npm trusted publishing with a configured GitHub trusted
publisher, or the existing `NPM_TOKEN` secret. Check the registry version and
the actual `npx --yes --package=codex-multi@latest codex-multi --version` output
before reporting the release as available.

## Test layers

- Unit tests cover registry validation, auth inspection, config isolation,
  launcher ownership, argument parsing, and environment scrubbing.
- Desktop alias tests build bundles against a fake `.app` under
  `CODEX_MULTI_APPS_DIR` with `CODEX_MULTI_NO_NATIVE_TOOLS=1`, so the
  macOS-only logic runs on every CI platform without `open`, `codesign`, or
  `lsregister`.
- Icon tests round-trip PNG members of `.icns` containers (extraction, badge
  compositing, box-filter downscaling, iconset layout) in pure JS, so they run
  unchanged on Linux and Windows CI.
- Desktop runtime tests mock process enumeration and native tool callbacks;
  they cover running-profile mutation guards, scan failures, startup timeouts,
  and exact process matching without launching the installed desktop app.
- Regression tests cover profile and alias collisions, staged replacement and
  registry rollback, disabled desktop data renames, unknown-field preservation,
  separated login, shell environment scrubbing, and malformed icon fallback.
- Security regressions cover exclusive atomic writes, credential symlinks and
  hard links, path traversal before lock creation, semantic plist ownership,
  delayed desktop startup, explicit pending-launch recovery under both locks,
  and callback-router interruption/rollback failures.
- Credential/config regressions cover disguised and dangling auth links,
  file-descriptor swaps, recovery failure preservation, semantic TOML keys,
  named profile overrides, enforced CLI storage, and no-op private config writes.
- CLI/UI regressions cover strict manager flag validation, partial scripted edits,
  leading Codex options before login/logout, literal prompts, terminal EOF,
  cancellation, I/O failure cleanup, and safe native desktop dispatch.
- Integration tests import a fake file-based login and launch a fake Codex
  executable through a real profile home.
- Packaging is checked with `npm pack --dry-run`.
- GitHub Actions runs typecheck, tests, build, tarball installation and binary
  smoke checks on Node 22 and 24 across Ubuntu, macOS and Windows. It also
  runs the built CLI on Node 18 without loading the newer development tools.

## Conventions

- Test files live in `test/` and use the `*.test.ts` suffix.
- Every test owns a unique temporary directory and removes it afterward.
- Never place a real API key, access token, refresh token, or `auth.json` in a
  test fixture.
- Guard Unix permission assertions and symlink assumptions on Windows.
- Error paths and both sides of conditionals should have behavior assertions.

Desktop launch-boundary tests cover exact profile paths, ambient credential
scrubbing, preservation of custom MCP environment, native open/startup failures,
and absence of URL-scheme registration in alias bundles. Live connector OAuth
approvals require verification in the intended account; they are not covered by
the mocked launch tests.

Callback-router tests cover opt-in installation, root ownership, foreign bundles
and LaunchAgents, malformed saved state, exact-handler registration, rollback,
missing-bundle recovery, and disable behavior. On macOS, native tests compile the
Swift helper and run production URL/path/queue validators without changing the
system handler. The installer explicitly targets macOS 12+; native registration
is verified through effective URL routing before success is reported.

Live smoke checks on macOS validated callback-handler enable/disable restoration,
profile discovery for an existing and a throwaway separated profile, and private
separated-home files. Real third-party approvals still require service consent
and confirmation in the intended account; automated tests do not certify every
connector's server behavior.
