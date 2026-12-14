import { pageMetadata, renderPage } from "@/lib/cms/page-route";

// Software development for USA businesses (search and AI-answer page). Served from cache; Publish in the admin panel refreshes it instantly.
export const revalidate = 600;

export const generateMetadata = () => pageMetadata("usa");

export default function PageUsa() {
  return renderPage("usa");
}
