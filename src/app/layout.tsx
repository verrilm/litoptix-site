import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Satoshi, the typeface used throughout the Figma file (self-hosted from Fontshare).
const satoshi = localFont({
  src: [
    { path: "./fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LitOptix | Trial Presentation & Litigation Graphics",
  description:
    "Trial presentation, litigation graphics, 3D animation and courtroom technology for high-stakes litigation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={satoshi.variable}>
      <body>{children}</body>
    </html>
  );
}
