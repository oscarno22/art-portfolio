import type { Metadata } from "next";
import {
  Anton,
  Bungee,
  Geist,
  Permanent_Marker,
  Playfair_Display,
  Special_Elite,
} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// The cut-out letter faces. Exposed as --ff-* and mapped to Tailwind font
// utilities (font-anton, font-bungee, font-typewriter, font-marker) in
// globals.css.
const anton = Anton({
  variable: "--ff-anton",
  weight: "400",
  subsets: ["latin"],
});

const bungee = Bungee({
  variable: "--ff-bungee",
  weight: "400",
  subsets: ["latin"],
});

const specialElite = Special_Elite({
  variable: "--ff-elite",
  weight: "400",
  subsets: ["latin"],
});

const permanentMarker = Permanent_Marker({
  variable: "--ff-marker",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "My Gallery | Dink Nolen III",
  description:
    "Mixed-media and painting by Dink Nolen III of Matthews, NC — and The Bruce, a.k.a. My Art in a Box, his mobile gallery studio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fonts = [
    geistSans,
    playfair,
    anton,
    bungee,
    specialElite,
    permanentMarker,
  ]
    .map((f) => f.variable)
    .join(" ");

  return (
    <html lang="en" className={`${fonts} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
