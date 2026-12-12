import { Montserrat, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

const titleFont = Montserrat({
  subsets: ["latin"],
  variable: "--font-title",
  weight: "variable",
});

const bodyFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  weight: "variable",
});

interface SiteDocumentProps {
  children: ReactNode;
}

export function SiteDocument({ children }: SiteDocumentProps) {
  return (
    <html lang="pt-PT">
      <body className={`${titleFont.variable} ${bodyFont.variable}`}>
        {children}
      </body>
    </html>
  );
}
