"use client";

import { useState, type FormEvent } from "react";
import { encryptBackup, fetchBackup } from "@/lib/backup.mjs";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function BackupPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = form.querySelectorAll("input");
    const password = fields[0].value;
    if (password.trim().length < 16 || password !== fields[1].value) {
      setMessage("Use at least 16 characters and enter the same passphrase twice.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const bytes = await encryptBackup(await fetchBackup(undefined), password);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "organic-jaipur-" + new Date().toISOString().replace(/:/g, "-") + ".ojbackup";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      form.reset();
      setMessage("Download started. Keep the file and passphrase in separate safe places.");
    } catch {
      setMessage("Backup failed. Check your admin session and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHeader title="Private backup" eyebrow="Store data" />
      <form method="post" onSubmit={download} className="mt-6 max-w-xl space-y-5 rounded-2xl border border-brand-100 bg-white p-6">
        <p>Download orders, items, products, customers, addresses, reviews, coupons, coupon usage and messages.</p>
        <p className="text-sm">Your browser encrypts the file. Use a separate passphrase and save it securely. A lost passphrase cannot be recovered.</p>
        {["password", "confirm"].map(name => (
          <label key={name} className="block text-sm font-semibold">
            {name === "password" ? "Backup passphrase (16+ characters)" : "Confirm passphrase"}
            <input type="password" autoComplete="new-password" minLength={16} required
              className="mt-2 block w-full rounded-lg border border-brand-200 p-3" />
          </label>
        ))}
        <button disabled={busy} className="rounded-full bg-brand-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? "Preparing backup…" : "Download encrypted backup"}
        </button>
        <p role="status" className="text-sm">{message}</p>
      </form>
    </>
  );
}
