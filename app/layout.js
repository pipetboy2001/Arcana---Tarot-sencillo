import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Actualizar si el deploy pasa a un dominio propio.
const SITE_URL = "https://tarotbackup.vercel.app";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Tarot Backup",
  description: "Un lugar para registrar las tiradas de tarot que ya hiciste.",
  openGraph: {
    title: "Tarot Backup",
    description: "Un lugar para registrar las tiradas de tarot que ya hiciste.",
  },
};

export const viewport = {
  themeColor: "#140b26",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Providers>{children}</Providers>
        <Toaster theme="dark" richColors />
      </body>
    </html>
  );
}
