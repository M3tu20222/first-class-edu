import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SessionProvider } from "@/components/auth/session-provider";
import { RegisterPwa } from "@/components/pwa/register";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "İkinci Sınıf - Eğitim Platformu",
  description: "2. sınıf öğrencileri, velileri ve öğretmenleri için eğitici ve eğlenceli platform",
  keywords: ["eğitim", "ikinci sınıf", "öğrenme", "oyun", "veli"],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "2. Sınıf",
  },
};

export const viewport: Viewport = {
  themeColor: "#ff3d9a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        <SessionProvider>
          <ThemeProvider defaultTheme="auto" storageKey="ikinci-sinif-theme">
            {children}
          </ThemeProvider>
        </SessionProvider>
        <RegisterPwa />
      </body>
    </html>
  );
}
