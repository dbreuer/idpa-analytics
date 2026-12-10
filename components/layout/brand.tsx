import Image from "next/image";
import Link from "next/link";

export function Brand({ locale = "hu" }: { locale?: "hu" | "en" }) {
  return (
    <Link href={locale === "en" ? "/en" : "/"} className="range-brand" aria-label={locale === "en" ? "Range Journal Statistics – home" : "Range Journal Statistics – kezdőlap"}>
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
