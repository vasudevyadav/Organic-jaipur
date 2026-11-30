import JaipurProductGuide from "@/components/JaipurProductGuide";
import { pageMetadata } from "@/lib/metadata";

const title = "Raw Honey in Jaipur";
const description = "Organic Jaipur offers lightly filtered raw honey. Try it with plain curd or oats and compare jar sizes by current price per 100 g. Check the jar label for storage instructions.";

export const revalidate = 300;
export const metadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/raw-honey-jaipur" },
});

export default function Page() {
  return <JaipurProductGuide title={title} description={description} category="HONEY" processHref="/quality-promise" />;
}
