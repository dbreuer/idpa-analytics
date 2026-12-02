import Image from "next/image";
import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="range-brand" aria-label="Range Journal Statistics – kezdőlap">
      <Image
        src="/brand/lockup-horizontal-dark.svg"
        alt="Range Journal"
        width={200}
        height={60}
        priority
      />
      <span className="range-brand-label">Statistics</span>
    </Link>
  );
}
