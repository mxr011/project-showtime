import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/og";
import { Monogram } from "@/lib/og-monogram";

/** Favicon: an M monogram in Bone on Carbon, with one Signal mark. */
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  return new ImageResponse(<Monogram px={32} />, { ...size, fonts: await ogFonts() });
}
