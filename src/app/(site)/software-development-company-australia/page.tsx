import { pageMetadata, renderPage } from "@/lib/cms/page-route";

// Country landing page (search and AI-answer page). Served from cache; Publish in the admin panel refreshes it instantly.
export const revalidate = 600;

export const generateMetadata = () => pageMetadata("australia");

export default function PageAustralia() {
  return renderPage("australia");
}
