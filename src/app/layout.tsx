import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sri Lanka Travel Guide",
  description: "Discover Sri Lanka — attractions, hotels, food, and your personal itinerary.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable} h-full antialiased`}>
      <head>
        <link rel="stylesheet" href="/frappe-gantt.css" />
      </head>
      <body className="min-h-full flex flex-col" style={{ background: "var(--cream)", color: "var(--text)" }}>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
