import type { Metadata } from "next";
import "./globals.css";
import "./mobile-menu.css";

export const metadata: Metadata = {
  title: "Bear Lounge | QR Menü",
  description: "Bear Lounge dijital menü.",
  applicationName: "Bear Lounge",
  openGraph: { title: "Bear Lounge | QR Menü", description: "Bear Lounge dijital menü.", type: "website", locale: "tr_TR" },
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
    <html lang="tr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
