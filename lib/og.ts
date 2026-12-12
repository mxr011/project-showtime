import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Brand colours for generated images (mirror the @theme tokens in app/globals.css). */
export const OG = { carbon: "#101010", bone: "#EAE8E2", concrete: "#808080", signal: "#D7FF00" } as const;

/** Fonts for next/og images (share card, icons). Latin subsets, read at build time. */
export async function ogFonts() {
  const dir = join(process.cwd(), "assets/og");
  const [archivo, mono] = await Promise.all([
    readFile(join(dir, "archivo-expanded-800.woff")),
    readFile(join(dir, "jetbrains-mono-400.woff")),
  ]);
  return [
    { name: "Archivo", data: archivo, weight: 800 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}
