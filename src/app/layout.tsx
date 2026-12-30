import type { Metadata } from "next";
import localFont from "next/font/local";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { BookingProvider } from "@/context/BookingContext";
import "./globals.css";
import "./story.css";
import "./makeover.css";
import "./services.css";
import "./artists.css";
import "./studio.css";
import "./membership.css";
import "./booking.css";
import "./footer.css";

const anton = localFont({
  src: "../../public/fonts/Anton.ttf",
  variable: "--font-anton",
  weight: "400",
  display: "swap",
});

const instrument = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument",
  display: "swap",
});

const manrope = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FORME® — Men's Grooming Studio",
  description: "Good hair. Great company. Cuts, shaves and styling at FORME®.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={[anton.variable, instrument.variable, manrope.variable].join(" ")}>
      <body suppressHydrationWarning>
        <SmoothScrollProvider>
          <BookingProvider>{children}</BookingProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
