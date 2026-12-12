export const EVENT = {
  titleLead: "Festas de",
  titleAccent: "Amiais",
  titleConnector: "de",
  titleRest: "Baixo",
  startDate: "2027-01-29",
  endDate: "2027-02-02",
  socialLinks: [
    {
      name: "Instagram",
      href: "https://www.instagram.com/festasamiaisdebaixo",
    },
    {
      name: "Facebook",
      href: "https://www.facebook.com/festasamiaisdebaixo",
    },
  ],
} as const;

export const EVENT_NAME = `${EVENT.titleLead} ${EVENT.titleAccent} ${EVENT.titleConnector} ${EVENT.titleRest}`;

export const ANNOUNCEMENT_COPY = {
  dedication: "Festa em Honra do Mártir São Sebastião",
  logoAlt: "Comissão de Festas de Amiais de Baixo 2027",
  skipToContent: "Saltar para o conteúdo",
  datesLabel: "Datas das festas",
  dateSeparator: "a",
  socialNavigation: "Redes sociais",
} as const;

export function getEditionDates() {
  const options = {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  } as const;

  const format = (date: string, formatOptions: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-PT", formatOptions)
      .formatToParts(new Date(date))
      .map(({ type, value }) =>
        type === "month" ? value[0].toUpperCase() + value.slice(1) : value,
      )
      .join("");

  return {
    start: format(EVENT.startDate, options),
    end: format(EVENT.endDate, { ...options, year: "numeric" }),
  };
}
