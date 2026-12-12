import { promises as fs } from "node:fs";
import {
  append,
  findRegistered,
  loadRegistered,
  recoverProfileRemovalLocked,
  slugify,
  validLabel,
  validSlug,
  type Profile,
} from "../core/registry.ts";
import { isOnPath, launcherPath, profileHome, profileMutationLockPath } from "../core/paths.ts";
import { buildProfileHome } from "../core/profile-home.ts";
import { assertProfileAuthIsolation, copyCurrentAuth, inspectAuth } from "../core/auth.ts";
import { withFileLock } from "../core/lock.ts";
import { login, type LoginOptions } from "../core/login.ts";
import { syncLaunchers } from "../core/wrappers.ts";
import { setDesktopEnabledLocked } from "./desktop.ts";
import { promptLine } from "../ui.ts";

export interface AddOptions extends LoginOptions {
  name?: string | undefined;
  slug?: string | undefined;
  importCurrent?: boolean | undefined;
  desktop?: boolean | undefined;
  desktopName?: string | undefined;
  desktopColor?: string | undefined;
  separated?: boolean | undefined;
}

export async function add(options: AddOptions = {}): Promise<void> {
  const label = options.name ?? (await promptLine("Profile display name"));
  if (!validLabel(label)) {
    throw new Error("display name must be non-empty and contain no control characters");
  }
  let slug =
    options.slug ??
    (await promptLine("Command suffix (without codex-)", slugify(label)));
  slug = slug.replace(/^codex-/, "");
  if (!validSlug(slug)) {
    throw new Error(
      'suffix must use lowercase letters, numbers, and internal hyphens only; "multi" is reserved',
    );
  }
  await withFileLock(profileMutationLockPath(slug), async () => {
    await addLocked(label, slug, options);
  });
}

async function addLocked(label: string, slug: string, options: AddOptions): Promise<void> {
  await recoverProfileRemovalLocked(slug);
  if (await findRegistered(slug)) throw new Error(`profile ${slug} already exists`);
  try {
    await fs.lstat(profileHome(slug));
    throw new Error(
      `profile directory ${profileHome(slug)} already exists; move or remove it explicitly before adding this profile`,
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const profile: Profile = {
    slug,
    label,
    createdAt: new Date().toISOString(),
    ...(options.separated ? { separated: true } : {}),
  };
  // The mutation lock already created the parent. Only roll back a directory
  // that this operation exclusively created, including on config errors.
  await assertProfileAuthIsolation(slug);
  await fs.mkdir(profileHome(slug), { mode: 0o700 });
  let committed = false;
  try {
    await buildProfileHome(slug, options.separated === true);
    if (options.importCurrent) {
      await copyCurrentAuth(slug);
    } else {
      process.stdout.write(`\nSign in to the Codex account for "${label}".\n\n`);
      await login(profile, options);
    }
    const status = await inspectAuth(slug);
    if (!status.ok) throw new Error(status.problem ?? "profile login is invalid");
    await append(profile);
    committed = true;
    let launchCommand = `npx codex-multi@latest launch ${slug}`;
    try {
      const result = await syncLaunchers(await loadRegistered());
      printConflicts(result.conflicts);
      if (!isOnPath(result.dir)) {
        process.stderr.write(
          `\nAdd ${result.dir} to your PATH and reopen the terminal to use the launcher.\n`,
        );
      } else if (!result.conflicts.includes(launcherPath(slug))) {
        launchCommand = `codex-${slug}`;
      }
    } catch (error) {
      process.stderr.write(
        `warning: profile was saved but its launcher could not be created: ${(error as Error).message}\n` +
          `Run "cpm sync" after fixing the launcher directory.\n`,
      );
    }
    if (options.desktop) {
      try {
        await setDesktopEnabledLocked(slug, true, {
          aliasName: options.desktopName,
          color: options.desktopColor,
        });
      } catch (error) {
        process.stderr.write(
          `warning: profile was saved but its desktop alias could not be created: ${(error as Error).message}\n` +
            `Run "cpm edit ${slug} --desktop" after fixing it.\n`,
        );
      }
    }
    console.log(`\nAdded ${label}. Launch it with: ${launchCommand}`);
  } catch (error) {
    if (!committed) await fs.rm(profileHome(slug), { recursive: true, force: true });
    throw error;
  }
}

function printConflicts(conflicts: string[]): void {
  for (const path of conflicts) {
    process.stderr.write(`warning: launcher already exists and was not replaced: ${path}\n`);
  }
}
