export const LOCALES = ["pt"] as const;

export type Locale = (typeof LOCALES)[number];
export type PageKey = "home" | "history";

export const ROUTES: Record<Locale, Record<PageKey, string>> = {
  pt: {
    home: "/",
    history: "/historia/",
  },
};
