import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Footer2 } from "@/components/footer2";
import { Rule } from "@/components/grid-frame";
import { ScrollProgress } from "@/components/scroll-progress";
import "./globals.css";

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.buildloopy.dev"),
  title: "Loopy: the calm control room for your coding agents",
  description:
    "Run Claude Code, Codex and more side by side, across every project. Free and open source for macOS, Windows and Linux.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ScrollProgress />
          {children}
          <Rule />
          <Footer2 />
        </ThemeProvider>
      </body>
    </html>
  );
}
