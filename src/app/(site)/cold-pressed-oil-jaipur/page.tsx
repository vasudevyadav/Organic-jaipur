import JaipurProductGuide from "@/components/JaipurProductGuide";
import { pageMetadata } from "@/lib/metadata";

const title = "Cold-Pressed Oil in Jaipur";
const description = "Kachi ghani mustard oil brings a sharp flavour to Rajasthani tadka and sabzi. Check the pressing method, ingredient list and storage directions for the bottle you choose.";

export const revalidate = 300;
export const metadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/cold-pressed-oil-jaipur" },
});

export default function Page() {
  return <JaipurProductGuide title={title} description={description} category="MUSTARD_OIL" processHref="/farm-to-home" />;
}
