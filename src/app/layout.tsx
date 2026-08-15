import type { Metadata, Viewport } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CorreHub", template: "%s | CorreHub" },
  description: "Encontre grupos, participe de corridas e compartilhe cada quilômetro.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#07090c", colorScheme: "dark", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
