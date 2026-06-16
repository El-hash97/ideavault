import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IdeaVault — Innovation & Improvement Log",
  description: "Platform untuk mendokumentasikan, mengelola, dan mempresentasikan ide inovasi bulanan kepada manajemen.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
