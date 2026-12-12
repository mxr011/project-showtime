import { OG } from "./og";

/** Favicon / touch icon: an M monogram in Bone on Carbon, with one Signal mark. */
export function Monogram({ px }: { px: number }) {
  const u = px / 32;
  return (
    <div style={{ width: px, height: px, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", background: OG.carbon }}>
      <div style={{ fontFamily: "Archivo", fontWeight: 800, fontSize: 25 * u, lineHeight: 1, color: OG.bone, marginTop: -1 * u }}>M</div>
      <div style={{ position: "absolute", right: 3 * u, bottom: 3 * u, width: 4 * u, height: 4 * u, background: OG.signal }} />
    </div>
  );
}
