export default function CatalogNotice({ stale }: { stale: boolean }) {
  if (!stale) return null;
  return (
    <p role="status" className="bg-cream px-4 py-3 text-center text-sm text-forest-900">
      Showing saved products. Prices and stock may have changed. You can send your cart on WhatsApp for confirmation.
    </p>
  );
}
