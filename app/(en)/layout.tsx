import type { Metadata } from "next";
import type { ReactNode } from "react";

import { englishHome } from "@/lib/i18n";
import { siteMetadata } from "@/lib/site-metadata";
import "../globals.css";

export const metadata: Metadata = {
  ...siteMetadata,
  title: {
    default: "Range Journal Statistics | Hungarian sport shooting statistics",
    template: "%s | Range Journal Statistics",
  },
  description: englishHome.description,
};

export default function EnglishRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
