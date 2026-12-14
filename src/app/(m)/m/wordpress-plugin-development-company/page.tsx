import "../../look-commerce.css"; // this page's section-head look (was loaded by (m)/layout.tsx for every phone page); first, so the cascade order is unchanged
import { mobileMetadata, renderMobilePage } from "@/components/site/mobile/pages/render";

// /wordpress-plugin-development-company as an app screen: the same CMS page as the laptop route, shown with the MobileApp kit. A page designer may replace this with a bespoke screen.
export const revalidate = 600;

export const generateMetadata = () => mobileMetadata("wordpress-plugin");

export default function Page() {
  return renderMobilePage("wordpress-plugin");
}
