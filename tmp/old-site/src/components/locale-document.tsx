import { Barlow_Condensed, Lora, Source_Sans_3 } from "next/font/google";
import type { ReactNode } from "react";

const displayFont = Barlow_Condensed({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["700", "800"],
});

const editorialFont = Lora({
  subsets: ["latin"],
  variable: "--font-editorial",
  weight: "400",
});

const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
  weight: "variable",
});

interface LocaleDocumentProps {
  lang: string;
  children: ReactNode;
}

export function LocaleDocument({ lang, children }: LocaleDocumentProps) {
  return (
    <html lang={lang}>
      <body
        className={`${displayFont.variable} ${editorialFont.variable} ${bodyFont.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
