import "./globals.css";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react";
import { SITE_URL, totals } from "@/lib/athlete";

const display = localFont({
  src: "./fonts/BigShoulders.woff2",
  variable: "--font-display",
  weight: "100 900",
});
const body = localFont({
  src: "./fonts/InstrumentSans.woff2",
  variable: "--font-body",
  weight: "400 700",
});

const title = "Eric Henderson II | Running back, class of 2028";
const description = `${totals.yards.toLocaleString("en-US")} rushing yards in ${totals.games} games as a junior at Bulls College Prep, Chicago. Season stats, film and contact.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: { title, description, url: "/", type: "profile", images: ["/share-ii.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/share-ii.png"] },
};

export const viewport: Viewport = { themeColor: "#CE1141" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable}`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
