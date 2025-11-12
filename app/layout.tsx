// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import RootLayoutClient from "./root-layout.client";  // <-- aquí

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "SmartFloorsJR - Sistema de Monitoreo Ambiental e IA",
  description:
    "SmartFloorsJR: Sistema de monitoreo ambiental y gestión energética impulsado por IA para edificios inteligentes. Monitoreo en tiempo real, predicción con IA, alertas automáticas y reportes avanzados.",
  generator: "v0.app",
  keywords: "monitoreo ambiental, gestión energética, IA, edificios inteligentes, HVAC, IoT",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body
        className={`${geist.variable} ${geistMono.variable} min-h-screen font-sans antialiased bg-background text-foreground`}
      >
        <RootLayoutClient>{children}</RootLayoutClient>
      </body>
    </html>
  );
}
