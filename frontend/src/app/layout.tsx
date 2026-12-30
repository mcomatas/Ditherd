import "./globals.css";
import { NavBar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { getCurrentUser } from "@/lib/session";
import { Archivo, Instrument_Sans, Bricolage_Grotesque } from "next/font/google";
import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument-sans" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage-grotesque" });

export const metadata: Metadata = {
  title: { template: `%s • ${SITE_NAME}`, default: SITE_NAME },
  description: "Find games, rate them, and keep a log of what you've played.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html
      lang="en"
      className={`min-h-full antialiased ${archivo.variable} ${instrument.variable} ${bricolage.variable}`}
    >
      <body className="flex flex-col min-h-dvh bg-page text-text-primary font-body">
        <NavBar user={user}/>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
