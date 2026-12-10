import type { Metadata } from "next";

import HungarianRootLayout from "./(hu)/layout";
import HungarianNotFound from "./(hu)/not-found";
import { siteMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = {
  ...siteMetadata,
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <HungarianRootLayout>
      <HungarianNotFound />
    </HungarianRootLayout>
  );
}
