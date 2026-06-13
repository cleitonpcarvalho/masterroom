import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-hanken",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Master Room Members",
    template: "%s | Master Room Members",
  },
  description: "Plataforma premium de membros Master Room",
  icons: {
    icon: "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/favicom%20MASTER%20ROOM%20MEMBERS.png",
    shortcut: "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/favicom%20MASTER%20ROOM%20MEMBERS.png",
    apple: "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/favicom%20MASTER%20ROOM%20MEMBERS.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={hankenGrotesk.variable}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
