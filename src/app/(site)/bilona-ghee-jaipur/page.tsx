import JaipurProductGuide from "@/components/JaipurProductGuide";
import { pageMetadata } from "@/lib/metadata";

const title = "Bilona Ghee in Jaipur";
const description = "Bilona describes the preparation process. Milk is set into curd, churned to separate butter, and the butter is heated to make ghee. Compare Gir cow, Desi cow and buffalo options by milk source, pack size and current price.";

export const revalidate = 300;
export const metadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/bilona-ghee-jaipur" },
});

export default function Page() {
  return <JaipurProductGuide title={title} description={description} category="GHEE" processHref="/making-process/bilona-ghee" />;
}
