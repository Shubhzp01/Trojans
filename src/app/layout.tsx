import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { UiProvider } from "@/components/UiContext";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sentinel — Forensic Threat Defence & Counterintelligence",
  description:
    "Emergency broadcast provenance verification, phishing & URL forensics, and credential exposure monitoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen antialiased">
        <UiProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </UiProvider>
      </body>
    </html>
  );
}
