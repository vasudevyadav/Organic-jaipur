"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteOrderButton({ id, orderNumber }: { id: string; orderNumber: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmation = window.prompt(
      `Permanently delete COD order ${orderNumber}, its items and coupon usage? This cannot be undone. Type ${orderNumber} to confirm.`
    );
    if (confirmation === null) return;
    if (confirmation.trim() !== orderNumber) {
      window.alert("Order number did not match. Nothing was deleted.");
      return;
    }
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: confirmation.trim() }),
      });
      if (!response.ok) {
        window.alert(response.status === 401 ? "Please sign in again." : "Could not delete this order. Refresh and check its status.");
      }
      router.refresh();
    } catch {
      window.alert("Could not confirm deletion. Refresh to check the order.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button type="button" disabled={deleting} onClick={handleDelete}
      aria-label={`Delete order ${orderNumber}`}
      className="ml-4 text-sm font-medium text-terracotta-600 hover:underline disabled:opacity-60">
      {deleting ? "Deleting…" : "Delete"}
    </button>
  );
}
