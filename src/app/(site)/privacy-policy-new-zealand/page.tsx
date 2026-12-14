import { PolicyPage, policyMetadata } from "@/lib/privacy/page";

export const metadata = policyMetadata("new-zealand");

export default function Page() {
  return <PolicyPage slug="new-zealand" />;
}
