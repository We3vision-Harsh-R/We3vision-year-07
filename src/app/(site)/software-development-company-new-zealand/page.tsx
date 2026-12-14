import { pageMetadata, renderPage } from "@/lib/cms/page-route";

// Country landing page (search and AI-answer page). Served from cache; Publish in the admin panel refreshes it instantly.
export const revalidate = 600;

export const generateMetadata = () => pageMetadata("new-zealand");

export default function PageNewZealand() {
  return renderPage("new-zealand");
}
