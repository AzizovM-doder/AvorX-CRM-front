import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Toaster } from "sonner";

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
        <Toaster
          position="top-right"
          expand={false}
          richColors={false}
          closeButton
          toastOptions={{
            duration: 3500,
            style: {
              background: 'rgb(15 23 42)',
              border: '1px solid rgb(30 41 59)',
              borderRadius: '16px',
              color: 'rgb(248 250 252)',
              fontSize: '13px',
              fontWeight: '600',
              padding: '14px 16px',
              boxShadow: '0 20px 60px -10px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04)',
              backdropFilter: 'blur(20px)',
              letterSpacing: '0.01em',
            },
            classNames: {
              success: 'toast-success',
              error: 'toast-error',
              warning: 'toast-warning',
              info: 'toast-info',
            },
          }}
        />
      </body>
    </html>
  );
}
