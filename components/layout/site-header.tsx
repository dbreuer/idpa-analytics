import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Brand } from "@/components/layout/brand";

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#content">Ugrás a tartalomra</a>
      <header className="gateway-header">
        <div className="gateway-header-inner">
          <Brand />
          <nav aria-label="Fő navigáció" className="gateway-nav">
            <Link href="/en" hrefLang="en" lang="en">English homepage</Link>
            <Link href="/#disciplines">Szakágak</Link>
            <a href="https://portal.mdlsz.com/racecalendar" target="_blank" rel="noreferrer">
              Versenynaptár <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
