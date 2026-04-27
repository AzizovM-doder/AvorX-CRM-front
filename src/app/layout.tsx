import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { AuthGuard } from "@/components/auth/AuthGuard";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AvorX / CRM ",
  description: "Enterprise-grade CRM for Industrial Applications",
  icons: {
    icon: "/AvorX-icon.png"
  }
};

import { Toaster } from "sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tg"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-slate-950 text-slate-50 selection:bg-amber-500/30 selection:text-amber-200">
        <Providers>
          <AuthGuard>{children}</AuthGuard>
        </Providers>
        <Toaster theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
