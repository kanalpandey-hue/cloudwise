
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Navigation from "@/app/components/navigation";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CloudWise | Cloud Infrastructure Advisor",
  description:
    "Analyse cloud workloads, compare infrastructure costs and simulate resource scaling.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#080e1b]">
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080e1b]/95 backdrop-blur-xl">
          <Navigation />
        </header>

        <div className="flex-1">{children}</div>

        <footer className="border-t border-white/10 px-6 py-5 text-center text-xs text-slate-500">
          CloudWise | Cloud Infrastructure Decision Support System
        </footer>
      </body>
    </html>
  );
}
