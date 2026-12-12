import { HistoryPage } from "@/components/history-page";
import { getPageMetadata } from "@/content/metadata";

export const metadata = getPageMetadata("pt", "history");

export default function PortugueseHistory() {
  return <HistoryPage locale="pt" />;
}
