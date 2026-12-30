import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PortfolioAiAgent } from "@/components/portfolio-ai-agent";
import { PortfolioIntro } from "@/components/portfolio-intro";
import { FluidWaterBackground } from "@/components/fluid-water-background";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#09090B",
};

export const metadata: Metadata = {
  title: "Rupam Mandal | Frontend Developer",
  description: "Personal portfolio of Rupam Mandal — Frontend Developer and Technology Community Builder.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-white">
        <div className="relative isolate min-h-dvh flex flex-col">
          <FluidWaterBackground />
          <PortfolioIntro />
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <PortfolioAiAgent />
        </div>
      </body>
    </html>
  );
}
