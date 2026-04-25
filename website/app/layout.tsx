import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carto Guinea — Cartographie nationale",
  description: "La première cartographie numérique des routes, avenues et villes de Guinée.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
