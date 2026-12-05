import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LitOptix | Trial Presentation & Litigation Graphics",
  description:
    "Trial presentation, litigation graphics, 3D animation and courtroom technology for high-stakes litigation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        {/* Satoshi (the Figma typeface) from Fontshare. Self-host later for best performance. */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
