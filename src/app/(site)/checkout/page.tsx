import { checkoutAvailable } from "@/lib/checkout-availability";
import { reportIssue } from "@/lib/report-issue";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-customer";
import CheckoutForm from "@/components/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const available = await checkoutAvailable();
  const user = available ? await getCurrentUser().catch(() => {
    reportIssue("database");
    return null;
  }) : null;
  const addresses = user
    ? await prisma.address.findMany({
        where: { userId: user.id },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      }).catch(() => {
        reportIssue("database");
        return [];
      })
    : [];

  return (
    <CheckoutForm
      codOnly={!available}
      user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
      addresses={addresses}
    />
  );
}
