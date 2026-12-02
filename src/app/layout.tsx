import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ZinImobili", template: "%s | ZinImobili" },
  description: "Sites de imobiliárias com identidade Zinbox: imóveis, contatos e gestão em um só lugar.",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2308080D'/%3E%3Ctext x='32' y='45' font-family='Arial' font-size='40' font-weight='bold' text-anchor='middle' fill='%23D4FF3F'%3EZ%3C/text%3E%3C/svg%3E",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
