import { desktopSupported, syncDesktopAliases } from "../core/desktop.ts";
import { buildProfileHome } from "../core/profile-home.ts";
import { isOnPath, profileMutationLockPath } from "../core/paths.ts";
import { findRegistered, isSeparated, load, loadRegistered } from "../core/registry.ts";
import { tryWithFileLock } from "../core/lock.ts";
import { syncLaunchers } from "../core/wrappers.ts";

export async function sync(): Promise<void> {
  for (const profile of await load()) {
    const refreshed = await tryWithFileLock(profileMutationLockPath(profile.slug), async () => {
      const current = await findRegistered(profile.slug);
      if (current) await buildProfileHome(current.slug, isSeparated(current));
    });
    if (!refreshed) {
      console.warn(`Profile ${profile.slug} is busy. Its home will refresh on the next launch.`);
    }
  }
  const profiles = await loadRegistered();
  const result = await syncLaunchers(profiles);
  console.log(
    `Launchers for ${profiles.length} profile(s): ${result.created} created, ${result.updated} updated, ${result.removed} removed.`,
  );
  console.log(`Launcher directory: ${result.dir}`);
  if (!isOnPath(result.dir)) {
    process.stderr.write(
      `warning: add ${result.dir} to your PATH and reopen the terminal to use launchers.\n`,
    );
  }
  for (const conflict of result.conflicts) {
    process.stderr.write(`warning: launcher already exists and was not replaced: ${conflict}\n`);
  }
  if (desktopSupported()) {
    const desktop = await syncDesktopAliases(profiles);
    console.log(
      `Desktop aliases: ${desktop.created} created, ${desktop.updated} updated, ${desktop.removed} removed (${desktop.dir}).`,
    );
    for (const conflict of desktop.conflicts) {
      process.stderr.write(`warning: desktop alias not synced: ${conflict}\n`);
    }
  }
}
