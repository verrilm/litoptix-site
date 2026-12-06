import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Satoshi, the typeface used throughout the Figma file (self-hosted from Fontshare).
const satoshi = localFont({
  src: [{ path: "./fonts/Satoshi-Variable.woff2", weight: "300 900", style: "normal" }],
  variable: "--font-satoshi",
  display: "swap",
});

// Icons live in public/ and need the deploy base path (GitHub Pages serves the site under /litoptix-site).
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: `${base}/icon.svg`, type: "image/svg+xml" },
      { url: `${base}/icon-512.png`, type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: `${base}/apple-touch-icon.png`, sizes: "180x180" }],
  },
  title: "LitOptix | Trial Presentation & Litigation Graphics",
  description:
    "Trial presentation, litigation graphics, 3D animation and courtroom technology for high-stakes litigation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={satoshi.variable}>
      <head>
        {/* Always open at the hero: no restored scroll position on refresh, and no jump to a #section */}
        <script
          dangerouslySetInnerHTML={{
            __html: `history.scrollRestoration="manual";if(location.hash)history.replaceState(null,"",location.pathname+location.search);scrollTo(0,0);addEventListener("pagehide",function(){scrollTo(0,0)});`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
