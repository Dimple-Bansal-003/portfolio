import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Cormorant_Garamond,
  JetBrains_Mono,
} from "next/font/google";
import { site, profile } from "@/lib/data";
import { MotionProvider } from "@/components/MotionProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: site.meta.title,
  description: site.meta.description,
  authors: [{ name: profile.name }],
  keywords: [
    "Dimple Bansal",
    "Software Engineer",
    "Backend Developer",
    "Full-Stack Developer",
    "AI Engineering",
    "Machine Learning",
    "Dhirubhai Ambani University",
    "Java",
    "Spring Boot",
    "Python",
    "FastAPI",
    "LangGraph",
  ],
  openGraph: {
    title: site.meta.title,
    description: site.meta.description,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${plusJakarta.variable} ${cormorant.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased text-[#F5F5F0] selection:bg-[#FF2E36]/30">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
