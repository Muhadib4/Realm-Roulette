import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Realm Roulette — One spin. Twenty worlds.",
  description:
    "A cinematic browser arcade where every spin selects a different modular mini-game Realm.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
