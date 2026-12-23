import { AppScreen, contactFrom, megaFrom } from "@/components/site/mobile/app";
import { JsonLd } from "@/components/site/json-ld";
import { ServicesList } from "@/components/site/services/services-list";
import { servicesGraph, servicesMetadata } from "@/components/site/services/services-seo";
import { getSiteSettings } from "@/lib/cms/queries";

// /services on a phone: the round service list opens by itself (phone-dock.tsx), with the plain list under it. The big Services page is for
// laptop and desktop only.
export const revalidate = 3600;

export const metadata = servicesMetadata;

export default async function Page() {
  const site = await getSiteSettings();
  return (
    <AppScreen page="services" title="Our Services" home contact={contactFrom(site)} messageHref="/contact" nav={{ tabs: [], mega: megaFrom(site) }}>
      <JsonLd graph={servicesGraph()} />
      <ServicesList />
    </AppScreen>
  );
}
