import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/og";
import { Monogram } from "@/lib/og-monogram";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  return new ImageResponse(<Monogram px={180} />, { ...size, fonts: await ogFonts() });
}
