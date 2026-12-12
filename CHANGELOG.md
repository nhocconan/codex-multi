# Changelog

All notable changes to this project are documented here.

## [Unreleased]

## [0.3.6] - 2026-12-12

### Fixed

- Forward Codex Cloud `--cloud` and `--env` options while preserving the
  desktop and login checks for prefixed commands.
- Share skills and plugin directories from the first launch on a fresh setup.
- Allow setup to be retried after correcting a broken base configuration.
  Suggest a working manager command if the launcher is unavailable.
- Update the bundled `cross-spawn` dependency to 7.1.2.

### Changed

- Sync now updates launchers and the desktop runtime even when one profile
  is busy. That profile's home refreshes on next launch. Run sync again
  after exit to refresh a deferred desktop shortcut.
- Simplify setup, sharing and recovery instructions. Removal prompts now
  mention private history and desktop data.
- Test actual profile creation, the generated launcher, doctor and Cloud
  argument parsing against the latest stable Codex CLI in CI.

## [0.3.5] - 2026-11-27

### Fixed

- Resolve relative `CODEX_MULTI_BASE_HOME` paths before creating shared links.
  Newly created profiles can resume chats and coordinate writers when the base
  home is configured relative to the working directory.

## [0.3.4] - 2026-11-27

### Fixed

- Share session, archive and writer-lock directories before the first Codex
  turn so another profile can find the chat by ID. Use the shared SQLite
  store for new shared profiles and a private store for separated profiles.
- Preserve existing profile-local history databases during sync. Doctor now
  identifies these databases and gives the command to reopen their chats.

### Changed

- Document when to resume a chat and when to fork it under another account.
  Native smoke tests now cover account checks, forks and follow-up turns
  across the CLI and the desktop app-server protocol.

## [0.3.3] - 2026-11-13

### Fixed

- Keep credential storage file-based across named profiles, project config, and
  CLI overrides; scrub ambient Codex API keys and workload identity selectors.
- Preserve previous credentials when backup recovery cannot replace the current
  file; validate opened credential files and exclude disguised auth links from
  shared state.
- Protect login with leading Codex options and logout while a desktop profile
  is active. Direct native app launches point to the isolated desktop command.
- Reject linked desktop data directories, unsafe router recovery records, and
  linked or oversized launcher/plist files; bound desktop process scans.
- Reject invalid manager flags and contradictory login methods before mutation;
  handle terminal cancellation, EOF, and I/O failures without hanging.
- Preserve unspecified fields during scripted profile edits and report config,
  launcher, and shared database isolation problems accurately in doctor.
- Preserve the Codex exit status through Windows launchers.

### Changed

- Parse and regenerate managed TOML semantically, preserving config values and
  forcing file-based credentials. Managed formatting/comments normalize; the
  base configuration stays untouched.
- Avoid replacing unchanged private configuration files on repeated launches.
- Add an optional native CLI smoke check with synthetic credentials and local
  Semgrep rules for repeatable security reviews.

## [0.3.2] - 2026-10-31

### Fixed

- Keep profile credentials isolated by rejecting linked auth files, linked
  backups, unsafe profile homes, and invalid profile paths before use.
- Prevent preplanted temporary files from redirecting credential, registry,
  launcher, or desktop-runtime writes; clean up failed replacements.
- Retry transient Windows file-lock errors during atomic replacement without
  removing the destination or exposing a partial file.
- Recognize desktop and callback-router ownership from actual plist values,
  rejecting comment, nested-key, and duplicate-key spoofs.
- Preserve callback-router recovery state before changing the URL handler and
  retain recovery material when rollback cannot be confirmed.
- Keep delayed or failed desktop launches protected from credential changes,
  renames, and removal. After cancelling a queued launch, recover with
  `cpm desktop-reset-pending <slug> --confirm-quit`.
- Update vulnerable development dependencies and add a security check to CI.

### Changed

- Reduce icon processing work while preserving identical artwork; use private
  scratch directories and reject oversized PNG dimensions before decoding.
- Skip process scans for unrelated apps in the callback chooser.
- Clarify that profile color badges identify launcher aliases; changing the
  official app's running Dock icon requires support inside that app.

## [0.3.1] - 2026-10-21

### Fixed

- Allow `codex-<profile> login --device-auth` when logged out, including through
  npx-backed launchers, with rollback on failure and active-desktop protection.
- Offer device-code or browser sign-in when an interactive launch detects missing
  or unusable local credentials, then continue the requested command. Print
  runnable alias and npx recovery commands for noninteractive launches.
- Allow profile `login status` and login help without requiring credentials.

## [0.3.0] - 2026-10-10

### Fixed

- Refuse alias collisions across profiles and manager roots; serialize bundle
  installation and keep previous bundles until a replacement commits.
- Restore aliases and desktop data when registry or filesystem updates fail,
  including renames of profiles whose desktop alias is disabled.
- Preserve unknown desktop registry fields and honor separated state during login.
- Block login, command-suffix rename, and removal while a profile's desktop
  instance runs; serialize alias launches with profile mutations.
- Scrub ambient credentials in alias launchers, refresh configuration before
  launching, and keep a bundled runtime independent of temporary npx caches.
- Escape names beginning with XML markup and fall back to the original icon
  for malformed PNG members. Enlarge badge colors and improve transparent edges.
- Correct the non-macOS guard test and add regression coverage for failures,
  ownership, concurrency, credential isolation, and desktop lifecycle handling.

### Added

- Optional macOS connector callback router: choose a running profile for each
  browser approval, with exact process delivery, no URL logging, and previous
  handler restoration on disable. The official app remains unmodified.
- README guide for enabling desktop aliases on existing profiles through the
  latest npx release, with launch, verification, and refresh commands.
- App integration guide clarifying shared plugins/MCP configuration and
  browser callback limitations; regression tests for the native launch boundary.

- Desktop app aliases (macOS): `cpm add --desktop` installs a per-profile
  alias app in `~/Applications` (named `<App> <Label>`, e.g. "ChatGPT Work")
  that opens the unmodified official desktop app with the profile's
  `CODEX_HOME` and its own app data directory, so multiple desktop instances
  run side by side, each signed into its own account. Spotlight, Raycast, and
  Dock pinning work.
- Distinct per-profile alias icons: each alias icon is the official app icon
  with a color badge (stable per-slug assignment; override with
  `--desktop-color`, revert with `auto`, opt out with `none`). Badges render
  locally from the app's own icon — no bundled artwork, no native image
  libraries — and fall back to the original icon whenever rendering is
  unavailable. Alias bundles record a `CodexMultiIcon` badge revision in their
  `Info.plist`, so `cpm sync` rebuilds bundles whose icon style or color
  changed and recreates bundles with a missing icon file.
- `cpm desktop <slug>` opens a profile's isolated desktop instance directly.
- `cpm edit <slug> --desktop / --no-desktop / --desktop-name / --desktop-color`
  and a "Desktop app alias" toggle in the interactive manager.
- `--separated` profile option to keep a profile's Codex state fully private
  instead of sharing base history, projects, and skills.
- `cpm sync`, `cpm doctor`, `cpm remove`, and `cpm list` now cover desktop
  aliases (marker-gated; foreign apps are never touched).
- `.codex-global-state.json` is private per profile so simultaneously running
  desktop instances never fight over one UI-state file.

### Changed

- `cpm edit <slug> --desktop` now always refreshes the alias bundle (name,
  icon, baked paths), even when nothing else changed.
- `cpm edit <slug> --desktop-name ""` resets a custom alias name back to the
  `<App> <Label>` default; the flag parser accepts explicitly empty values.
- Profile edits that only change desktop state (`--desktop`, `--no-desktop`,
  `--desktop-name`, `--desktop-color`) no longer prompt for the display name
  and slug.

## [0.2.3] - 2026-09-30

### Fixed

- Keep `app-server-daemon` and `app-server-control` private to each profile.
  Codex rejects symlinked daemon directories, preventing affected profiles from
  starting. Launch and sync now remove legacy links while preserving base daemon
  state, real profile daemon directories, and profile credentials.
- Run verification, build, and tarball checks during `npm version`; align the
  package lock version and prepare the release workflow for trusted publishing.

## [0.2.2] - 2026-09-22

### Fixed

- Generated launchers now use tiered manager resolution:
  1. Recorded manager binary if present on disk;
  2. Dynamic `codex-multi` / `cpm` PATH discovery (avoiding ~2s npx startup overhead and working offline);
  3. Isolated `npx` fallback passing `--prefix <tmpdir>` so invocations never fail with `sh: codex-multi: command not found` when running inside directories whose `package.json` defines `codex-multi`.
- Quoted launcher command on Windows to fix cross-platform CI assertions.
- Separated `cpm doctor` findings into fatal errors (exit code 1) and advisory warnings (exit code 0 for duplicate credentials).
- Upgraded dependencies to latest secure releases, resolving all audit vulnerabilities.

## [0.2.1] - 2026-07-24

### Fixed

- Generated `codex-<profile>` launchers now invoke the manager through
  `npx --package=codex-multi@<ver> codex-multi …` instead of `npx codex-multi@<ver> …`.
  The package ships two bins (`codex-multi` and `cpm`); the old form left npx to
  guess between them and, on a cold cache, could resolve to `cpm` and fail with
  `sh: cpm: command not found`. Naming the bin explicitly removes the ambiguity.
  Reordered `package.json` `bin` so `codex-multi` (matching the package name)
  comes first as a second line of defense.

## [0.2.0] - 2026-07-23

### Changed

- Rename the package and primary command to the shorter `codex-multi`.
- Make shared Codex skills a first-class feature: install a skill once under
  `~/.codex/skills` and use it from every account profile.
- Reserve `codex-multi` for the manager so it cannot collide with a generated
  profile launcher.

## [0.1.0] - 2026-07-23

### Added

- Run multiple Codex CLI accounts concurrently through `codex-<profile>` launchers.
- Add browser, device-code, API-key, access-token, and current-login import flows.
- Keep credentials isolated while sharing Codex config, skills, plugins, memories, and sessions.
- Add safe profile login rollback, rename, removal, synchronization, and local diagnostics.
- Support durable launchers for both global npm installs and one-off npx usage.
- Add cross-platform CI, security-focused unit tests, and an end-to-end launch test.
