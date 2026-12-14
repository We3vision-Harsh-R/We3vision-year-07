import "../../look-commerce.css"; // this page's section-head look (was loaded by (m)/layout.tsx for every phone page); first, so the cascade order is unchanged
import { mobileMetadata, renderMobilePage } from "@/components/site/mobile/pages/render";

// /custom-wordpress-development-services as an app screen: the same CMS page as the laptop route, shown with the MobileApp kit. A page designer may replace this with a bespoke screen.
export const revalidate = 600;

export const generateMetadata = () => mobileMetadata("custom-wordpress");

export default function Page() {
  return renderMobilePage("custom-wordpress");
}
