import type { Locale } from "@/content/routes";

export interface SiteCopy {
  siteName: string;
  brandName: string;
  brandSubtitle: string;
  skipToContent: string;
  primaryNavigation: string;
  navHome: string;
  navHistory: string;
  navProgramme: string;
  navArtists: string;
  navInformation: string;
  navTickets: string;
  menuOpen: string;
  menuClose: string;
  heroIntro: string;
  datesLabel: string;
  datesPlaceholder: string;
  locationLabel: string;
  locationValue: string;
  programmeLink: string;
  heroTicketLink: string;
  pausePhotos: string;
  resumePhotos: string;
  photoRibbonBeforeLabel: string;
  photoRibbonAfterLabel: string;
  historyEyebrow: string;
  historyTitle: string;
  historyPlaceholder: string;
  historyLink: string;
  artistsEyebrow: string;
  artistsTitle: string;
  artistsPlaceholder: string;
  ticketsEyebrow: string;
  ticketsTitle: string;
  ticketsPlaceholder: string;
  ticketOptionsTitle: string;
  ticketDateLabel: string;
  ticketPriceLabel: string;
  programmeEyebrow: string;
  programmeTitle: string;
  programmePlaceholder: string;
  programmeTimeLabel: string;
  programmeFaithLabel: string;
  programmeCommunityLabel: string;
  programmeMusicLabel: string;
  practicalEyebrow: string;
  practicalTitle: string;
  practicalAddressPlaceholder: string;
  practicalAccessibilityLabel: string;
  practicalAccessPlaceholder: string;
  practicalTransportLabel: string;
  practicalTransportPlaceholder: string;
  practicalContactLabel: string;
  practicalContactPlaceholder: string;
  sponsorsEyebrow: string;
  sponsorsTitle: string;
  sponsorsPlaceholder: string;
  archiveEyebrow: string;
  archiveTitle: string;
  archivePlaceholder: string;
  instagramEyebrow: string;
  instagramTitle: string;
  instagramIntro: string;
  instagramLoading: string;
  instagramUnavailable: string;
  instagramNotConfigured: string;
  instagramNoPosts: string;
  instagramPostLink: string;
  instagramProfileLink: string;
  instagramProfileMissing: string;
  historyPageEyebrow: string;
  historyPageTitle: string;
  historyPageIntro: string;
  historyChapterTitle: string;
  historyChapterPlaceholder: string;
  historyGalleryTitle: string;
  historyGalleryPlaceholder: string;
  returnHome: string;
  footerNavigation: string;
  footerLegal: string;
}

const PORTUGUESE_COPY: SiteCopy = {
  siteName: "Festas de Amiais de Baixo",
  brandName: "Amiais de Baixo",
  brandSubtitle: "Fé, música e comunidade",
  skipToContent: "Saltar para o conteúdo",
  primaryNavigation: "Navegação principal",
  navHome: "Início",
  navHistory: "História",
  navProgramme: "Programa",
  navArtists: "Artistas",
  navInformation: "Informação",
  navTickets: "Bilhetes",
  menuOpen: "Abrir navegação",
  menuClose: "Fechar navegação",
  heroIntro:
    "Uma celebração católica de devoção, tradições locais e música em Amiais de Baixo.",
  datesLabel: "Datas",
  datesPlaceholder: "A confirmar",
  locationLabel: "Local",
  locationValue: "Amiais de Baixo, Portugal",
  programmeLink: "Ver programa",
  heroTicketLink: "Informação sobre bilhetes",
  pausePhotos: "Pausar fotografias",
  resumePhotos: "Retomar fotografias",
  photoRibbonBeforeLabel: "Fotografias de tradições e comunidade",
  photoRibbonAfterLabel: "Fotografias de música e devoção",
  historyEyebrow: "Herança e devoção",
  historyTitle: "História das festas",
  historyPlaceholder: "Texto histórico aprovado: conteúdo necessário.",
  historyLink: "Ler a história",
  artistsEyebrow: "Música",
  artistsTitle: "Artistas",
  artistsPlaceholder: "Artistas e horários: a confirmar.",
  ticketsEyebrow: "Bilhetes",
  ticketsTitle: "Informação sobre bilhetes",
  ticketsPlaceholder: "Preços e forma de aquisição: a confirmar.",
  ticketOptionsTitle: "Modalidades e valores",
  ticketDateLabel: "Datas",
  ticketPriceLabel: "Valor",
  programmeEyebrow: "Celebração",
  programmeTitle: "Programa",
  programmePlaceholder: "Programa e horários confirmados: conteúdo necessário.",
  programmeTimeLabel: "Hora",
  programmeFaithLabel: "Celebrações religiosas",
  programmeCommunityLabel: "Tradição e comunidade",
  programmeMusicLabel: "Música",
  practicalEyebrow: "Preparar a visita",
  practicalTitle: "Informação prática",
  practicalAddressPlaceholder: "Morada exata e mapa: conteúdo necessário.",
  practicalAccessibilityLabel: "Acessibilidade",
  practicalAccessPlaceholder: "Conteúdo necessário.",
  practicalTransportLabel: "Transportes e estacionamento",
  practicalTransportPlaceholder: "Conteúdo necessário.",
  practicalContactLabel: "Contactos",
  practicalContactPlaceholder: "Conteúdo necessário.",
  sponsorsEyebrow: "Apoios",
  sponsorsTitle: "Apoios e patrocínios",
  sponsorsPlaceholder:
    "Entidades e logótipos confirmados: conteúdo necessário.",
  archiveEyebrow: "Memória visual",
  archiveTitle: "Edições anteriores",
  archivePlaceholder:
    "Cartazes e imagens com datas, créditos e permissões: conteúdo necessário.",
  instagramEyebrow: "Da comunidade",
  instagramTitle: "Publicações recentes",
  instagramIntro: "As cinco publicações mais recentes da conta oficial.",
  instagramLoading: "A carregar publicações.",
  instagramUnavailable: "As publicações não estão disponíveis neste momento.",
  instagramNotConfigured: "Conta oficial e integração: a confirmar.",
  instagramNoPosts: "Não há publicações disponíveis.",
  instagramPostLink: "Ver publicação no Instagram",
  instagramProfileLink: "Visitar o perfil no Instagram",
  instagramProfileMissing: "Perfil oficial do Instagram: a confirmar.",
  historyPageEyebrow: "Herança e devoção",
  historyPageTitle: "História das festas",
  historyPageIntro: "Texto histórico aprovado: conteúdo necessário.",
  historyChapterTitle: "Cronologia e capítulos",
  historyChapterPlaceholder: "Informação histórica: conteúdo necessário.",
  historyGalleryTitle: "Arquivo visual",
  historyGalleryPlaceholder:
    "Fotografias, datas, legendas, créditos e permissões: conteúdo necessário.",
  returnHome: "Voltar ao início",
  footerNavigation: "Navegação",
  footerLegal: "Entidade responsável e informação legal: conteúdo necessário.",
};

const SITE_COPY: Record<Locale, SiteCopy> = {
  pt: PORTUGUESE_COPY,
};

export function getSiteCopy(locale: Locale): SiteCopy {
  return SITE_COPY[locale];
}
