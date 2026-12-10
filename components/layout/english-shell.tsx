import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { englishHome as t } from "@/lib/i18n";

export function EnglishHeader() {
  return (
    <>
      <a className="skip-link" href="#content">{t.skip}</a>
      <header className="gateway-header">
        <div className="gateway-header-inner">
          <Brand locale="en" />
          <nav aria-label={t.navigation} className="gateway-nav">
            <Link href="/" hrefLang="hu" lang="hu">{t.hungarianHome}</Link>
            <Link href="/en#disciplines">{t.disciplines}</Link>
            <a href="https://portal.mdlsz.com/racecalendar" target="_blank" rel="noreferrer">
              {t.calendar} <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function EnglishFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-topline">
          <div>
            <Brand locale="en" />
            <p className="footer-copy">{t.footerCopy}</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>{t.footerSource}</p>
          <span>© {new Date().getFullYear()} Range Journal Statistics</span>
        </div>
      </div>
    </footer>
  );
}
