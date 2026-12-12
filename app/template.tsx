import { PageTransition } from "@/components/motion/PageTransition";

/** Re-mounts on every navigation (unlike layout.tsx), which is what drives the enter transition. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
