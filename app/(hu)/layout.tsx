import type { ReactNode } from "react";

import { siteMetadata } from "@/lib/site-metadata";
import "../globals.css";

export const metadata = siteMetadata;

export default function HungarianRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hu" className="h-full">
      <body className="min-h-full bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
