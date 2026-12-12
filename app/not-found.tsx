import Link from "next/link";
import { Heading } from "@/components/type/Heading";
import { Meta } from "@/components/type/Meta";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[80svh] flex-col justify-center pt-(--header-h)">
      <Meta className="mb-6 block">404 · Off-reel</Meta>
      <Heading as="h1" size="display">Nothing here.</Heading>
      <Link href="/work" className="meta link-draw hit-area mt-10 self-start">Back to the work →</Link>
    </div>
  );
}
