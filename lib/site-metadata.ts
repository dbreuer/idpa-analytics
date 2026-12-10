import type { Metadata } from "next";

import { siteOrigin } from "@/lib/discipline-paths";

const indexProduction = process.env.VERCEL_ENV !== "preview";

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: "Range Journal Statistics | Magyar sportlövészeti eredmények",
    template: "%s | Range Journal Statistics",
  },
  description:
    "Magyar sportlövészeti versenyeredmények, szezonranglisták és statisztikák a hivatalos forrásadatok alapján.",
  icons: {
    icon: "/brand/favicon.svg",
    apple: "/brand/apple-touch-icon.png",
  },
  robots: {
    index: indexProduction,
    follow: indexProduction,
    googleBot: { index: indexProduction, follow: indexProduction },
  },
};
