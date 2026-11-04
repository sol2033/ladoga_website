import { existsSync } from "node:fs";
import path from "node:path";

const RELEASES_REPOSITORY = "sol2033/ladoga_in_prod";
const ASSETS = {
  apk: { release: "Ladoga-7.2.apk", local: "VazLab.apk" },
  exe: { release: "Ladoga-7.2-Setup.exe", local: "VazLab-Setup.exe" },
} as const;

export async function getDownloads(): Promise<
  Record<keyof typeof ASSETS, string | null>
> {
  let published = new Set<string>();
  try {
    const response = await fetch(
      `https://api.github.com/repos/${RELEASES_REPOSITORY}/releases/latest`,
      {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (response.ok) {
      const release: { assets?: { name: string; state: string }[] } =
        await response.json();
      published = new Set(
        (release.assets ?? [])
          .filter((asset) => asset.state === "uploaded")
          .map((asset) => asset.name),
      );
    }
  } catch {
    // Временная недоступность GitHub не должна мешать открытию лендинга.
  }

  const resolve = (platform: keyof typeof ASSETS) => {
    const asset = ASSETS[platform];
    if (published.has(asset.release)) {
      return `https://github.com/${RELEASES_REPOSITORY}/releases/latest/download/${asset.release}`;
    }
    return existsSync(
      path.join(process.cwd(), "public", "downloads", asset.local),
    )
      ? `/downloads/${asset.local}`
      : null;
  };
  return { apk: resolve("apk"), exe: resolve("exe") };
}
