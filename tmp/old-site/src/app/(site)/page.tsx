import { HomePage } from "@/components/home-page";
import { getPageMetadata } from "@/content/metadata";

export const metadata = getPageMetadata("pt", "home");

export default function PortugueseHome() {
  return <HomePage locale="pt" />;
}
