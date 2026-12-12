# Codex Multi

Run two Codex accounts side by side. Type `codex-personal` in one terminal
and `codex-work` in another. Each uses its own login. Plain `codex` keeps
using your usual setup.

[Quick start](#quick-start) · [Sharing](#what-profiles-share) · [macOS app](#desktop-app-aliases-macos) · [Commands](#commands) · [Updates](#update) · [Troubleshooting](#troubleshooting)

> [!IMPORTANT]
> Profiles **share local chats, skills and plugins by default**. If work and
> personal history must stay separate, add `--separated` when creating the
> work profile. Both modes use settings from your base `config.toml`.

## Quick start

### 1. Install

Use a current Node.js LTS release with npm. The manager requires Node.js 18+
and the [official Codex CLI](https://github.com/openai/codex) on your `PATH`.
If `codex --version` already works, skip the first command.

```sh
npm install -g @openai/codex
npm install -g codex-multi
codex --version
cpm --version
```

`cpm` is short for `codex-multi`. Run `cpm` by itself to open the interactive
profile picker.

<details>
<summary>Use npx without installing the manager globally</summary>

Replace `cpm` in any example with `npx codex-multi@latest`. You still need
the official Codex CLI.

```sh
npx codex-multi@latest add --name Personal --slug personal
npx codex-multi@latest list
codex-personal login status
```

If you already created `personal` here, skip its `add` command below.

</details>

### 2. Create your accounts

Sign in to the intended account in the browser after each command.
Check which account the browser selected before approving.

```sh
cpm add --name Personal --slug personal
cpm add --name Work --slug work
```

For private work history, use `cpm add --name Work --slug work --separated`
in place of the second command. Create each profile only once.

The name is the label you see in the picker. The **slug** is the command
suffix. For example, `work` creates `codex-work`. Use lowercase letters,
digits and internal hyphens. The slug `multi` is reserved.

### 3. Verify and launch

```sh
cpm list
codex-personal login status
codex-work login status
cpm doctor
```

Look for `ready` beside each profile and check the sign-in method.
These checks inspect local state. A server can still reject an expired login.

Open your project, then run `codex-personal` or `codex-work`. To switch,
exit the session and launch the other command, or open a second terminal.
A profile can have one managed CLI process at a time.

If your shell can't find `codex-work`, run `cpm launch work` immediately
and follow the [launcher troubleshooting steps](#troubleshooting).

## What profiles share

| Data | Default profile | With `--separated` |
| --- | --- | --- |
| Codex login and desktop app data | Private | Private |
| Local chats and archives | Shared | Private |
| Skills, plugins and memories in the base home | Shared | Private |
| Settings from `~/.codex/config.toml` | Mirrored | Mirrored |
| Cloud tasks, credits and service access | Account and workspace | Account and workspace |

Every profile has its own `CODEX_HOME` and writable `auth.json`. Codex Multi
never replaces `~/.codex/auth.json` with a profile login. Treat login files
as passwords. Keep them out of Git, screenshots and issue reports.

The manager refreshes shared links and regenerates the profile's `config.toml`
on launch and sync. Edit the base configuration for lasting changes. Codex
Multi forces file-based Codex credentials and clears competing Codex login
variables. Custom providers and MCP servers can still use settings, paths
and environment variables shared by your shell. Profiles run as the same
operating system user.

A shared profile can use a skill installed in `~/.codex/skills`. A separated
profile keeps its own skills directory. The sharing mode is chosen at creation.
To change modes, create a new profile with a different slug.

## Commands

| Task | Command |
| --- | --- |
| Pick an account or manage profiles | `cpm` |
| See profiles and local login status | `cpm list` |
| Open Work | `codex-work` or `cpm launch work` |
| Pass arguments directly to Codex | `cpm launch work -- exec "Summarize this project"` |
| Review local changes | `codex-work review` |
| Sign in again | `cpm login work` |
| Sign out and keep the profile | `codex-work logout` |
| Change the display name | `cpm edit work --name "Day job"` |
| Change the launcher to `codex-job` | `cpm edit work --slug job` |
| Check configuration and launchers | `cpm doctor` |
| Refresh all profiles and aliases | `cpm sync` |
| Delete a profile after confirmation | `cpm remove work` |
| Show options | `cpm --help` |

`cpm use` and `cpm run` are aliases for `cpm launch`. The native
`--profile` option selects Codex settings. The launcher selects the account.

> [!WARNING]
> Removal deletes the profile's login, **private chats**, local files,
> launcher, desktop alias and desktop data. Shared files in the base home
> remain. To remove only a macOS shortcut, run `cpm edit work --no-desktop`.

### Other ways to sign in

Choose one method when creating a profile. For an existing profile use
`cpm login work`, optionally with `--device-auth`, `--api-key-env NAME` or
`--access-token-env NAME`. Quit that profile's desktop app and exit any
active CLI session first. A failed replacement restores the previous login.

- **Remote terminal** — Run `cpm add --name Remote --slug remote --device-auth`
  and follow the code prompt.
- **Existing file login** — Run `cpm import --name Current --slug current` to
  copy the base login once. If the login exists only in the OS keyring, use
  `cpm add` for a fresh sign-in. The two copies refresh independently.
- **API key or access token** — Supply the name of an environment variable
  populated by your secret manager. For example, run
  `cpm add --name API --slug api --api-key-env MY_CODEX_KEY`. The manager
  sends its value to Codex over standard input. Clear the variable afterward.

See [OpenAI's authentication guide](https://developers.openai.com/codex/auth/)
for sign-in methods and workspace requirements.

## Continue a local chat in another profile

Close the chat in its original CLI or desktop instance first. From the
same project directory, run `codex-work resume --all` and choose the chat.
For chats created by `exec`, use `codex-work resume --all --include-non-interactive`.

If you know the thread ID, replace `THREAD_ID` in these examples.

| Goal | Command |
| --- | --- |
| Continue the original conversation | `codex-work resume THREAD_ID` |
| Start a copy under Work with the prior context | `codex-work fork THREAD_ID` |

If Codex requires the original account or workspace, return to that account
to keep the original ID. To continue under Work, fork and send a message
to save the new thread. Only share conversation content you are allowed
to use in the destination workspace.

This requires shared local history. Older profiles may have their own
history database or populated session directories. Sync preserves them.
Use `cpm doctor` to check for a local database and reopen those chats
with the profile that created them.

## Desktop app aliases (macOS)

Install the official ChatGPT desktop app with Codex, or use an existing
Codex.app. To open an existing profile directly, run `cpm desktop work`.
For a shortcut you can find in Spotlight, run the following once.

```sh
cpm edit work --desktop --desktop-name "ChatGPT Work" --desktop-color blue
cpm doctor
```

Open **ChatGPT Work** from Spotlight or `~/Applications`. Check the account
in the app's profile menu. Repeat with a different slug and shortcut name
for each account. For a new profile, you can include `--desktop` in `cpm add`.

- **Change the badge** with `cpm edit work --desktop-color teal`. Use
  `auto` for the default or `none` for the original icon. Running windows
  use the official app's Dock icon.
- **Remove the shortcut** with `cpm edit work --no-desktop`. The account,
  CLI launcher and desktop data stay available.
- **Open a profile** with its shortcut or `cpm desktop work`. The manager
  blocks `codex-work app` because it cannot specify a separate desktop data
  directory through that command.

Each shortcut starts the unmodified app with a profile-specific Codex home
and Electron data directory. Opening the same shortcut reuses the running
instance. The manager only replaces shortcuts it owns for that profile and
manager directory. Choose another name if one is already taken.

### Apps, plugins, and browser approvals

By default, `codex:` links go to the system's registered app, which can be
a different profile. If you connect services from several profiles, you
can enable a chooser on macOS 12+.

<details>
<summary>Set up or remove the optional browser approval chooser</summary>

This changes the system handler for `codex:` links and installs a local
helper and user LaunchAgent to maintain that choice. The helper builds
with Apple's Command Line Tools. Run `xcode-select --install` if needed.

```sh
cpm callback-router enable
cpm callback-router status
```

1. Start the connection in the intended desktop profile.
2. Verify the service account in your browser, then approve.
3. In **Choose the Codex profile for this callback**, select the same
   running profile. macOS may request Automation permission.
4. Check the connection in that profile. Repeat for each account.

There is no default selection. The helper delivers the approval only to
the selected process. If it exits, restart the connection. Approval URLs
stay in memory. To restore the previous handler, run
`cpm callback-router disable`. Existing service connections stay in the app.

</details>

## Update

Update the manager and refresh launchers **on each machine**. Exit active
CLI sessions first for a complete refresh. For a global installation, run

```sh
npm install -g codex-multi@latest
cpm sync
cpm doctor
```

For npx, refresh the version pinned in the launcher fallback with

```sh
npx --yes --package=codex-multi@latest codex-multi sync
npx --yes --package=codex-multi@latest codex-multi doctor
```

Sync updates launchers and the shared desktop runtime. A busy profile's
home refreshes on its next launch. If sync reports a busy desktop shortcut,
run sync again after the session ends. Also run sync after moving Node.js.

Update the official Codex CLI and ChatGPT app through their own installers.
See [tested versions](TESTING.md#codex-compatibility) and
[OpenAI release notes](https://developers.openai.com/codex/changelog/).

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| `codex-work` is missing | Run `cpm sync`. Add the printed launcher directory to your user `PATH` and reopen the terminal. Use `cpm launch work` in the meantime. |
| Launcher name already taken | Run `cpm edit work --slug work-2`. Use `codex-work-2` afterward. |
| Login expired or wrong account | Quit that profile's desktop app, exit its CLI, then run `cpm login work`. For remote login, add `--device-auth`. |
| Another operation holds a lock | Close the CLI session for that slug. Wait for any sign-in or edit to finish, then retry. |
| A chat has an active writer | Close the original session or quit the desktop instance using that thread before resuming it. |
| Unsupported global option | Compare `codex --help` with the command you typed. [Update the manager](#update) and refresh launchers. |
| Desktop app moved | Run `cpm edit work --desktop` to detect it again. Set `CODEX_MULTI_DESKTOP_APP` first for a custom install. |
| Desktop launch timed out | Check whether the app finished opening. If you cancelled the launch, follow the recovery instructions below. |

**Recover a cancelled desktop launch** only after quitting the profile's app
and cancelling queued launches. Run `cpm desktop-reset-pending work --confirm-quit`.
The manager refuses while the profile is running. Until startup is observed
or cancellation is confirmed, login replacement, slug changes and removal
stay blocked.

### Environment overrides

Use absolute paths for custom locations and keep them consistent across
shells. `cpm doctor` shows the active paths.

| Variable | Purpose |
| --- | --- |
| `CODEX_MULTI_HOME` | Manager state, normally `~/.config/codex-multi` or `%APPDATA%\codex-multi` on Windows |
| `CODEX_MULTI_BASE_HOME` | Base Codex directory, normally `~/.codex` |
| `CODEX_MULTI_BIN_DIR` | Launcher directory, preferably `~/.local/bin` when writable and on `PATH` |
| `CODEX_MULTI_CODEX_BIN` | Exact Codex executable |
| `CODEX_MULTI_DESKTOP_APP` | Path to the official macOS `.app` |
| `CODEX_MULTI_APPS_DIR` | Shortcut directory, normally `~/Applications` |

## Development

Use Node.js 22 or 24 with the checked-in lockfile.

```sh
git clone https://github.com/nhocconan/codex-multi.git
cd codex-multi
npm ci
npm run verify
npm run test:native-cli
npm pack --dry-run
```

The native test needs the official CLI. It uses temporary profiles, fake
logins and a local model server. See [Testing](TESTING.md) for the desktop
backend check and release procedure.

[Changelog](CHANGELOG.md) · [MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
