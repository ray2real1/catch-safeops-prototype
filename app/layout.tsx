import type { Metadata } from "next";
import "./globals.css";

/**
 * Standalone Catch / SafeOps prototype.
 *
 * The whole prototype is marked noindex until public positioning is
 * intentionally decided. The /lab/catch-model-viewer route additionally
 * declares its own noindex robots metadata.
 */
export const metadata: Metadata = {
  title: "Catch / SafeOps — Internal Prototype",
  description:
    "Standalone, local-only prototype of the Catch / SafeOps Object Model v1.2. Internal proof of concept; not a product.",
  robots: { index: false, follow: false }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
