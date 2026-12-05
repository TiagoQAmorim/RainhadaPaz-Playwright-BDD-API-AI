"use client";

import { useEffect, useSyncExternalStore } from "react";
import { adminBtn } from "@/components/admin/AdminFormStyles";
import {
  adminImageUploadPending,
  subscribeAdminImageUpload,
} from "@/components/admin/admin-image-upload-pending";

export function AdminSaveButton({ label }: { label: string }) {
  const busy = useSyncExternalStore(
    subscribeAdminImageUpload,
    adminImageUploadPending,
    () => false,
  );

  useEffect(() => {
    function blockSaveWhileUploading(event: Event) {
      if (!adminImageUploadPending()) return;
      event.preventDefault();
      event.stopPropagation();
    }
    document.addEventListener("submit", blockSaveWhileUploading, true);
    return () => document.removeEventListener("submit", blockSaveWhileUploading, true);
  }, []);

  return (
    <button type="submit" className={`${adminBtn} disabled:cursor-not-allowed disabled:opacity-60`} disabled={busy}>
      {busy ? "Enviando fotos…" : label}
    </button>
  );
}
