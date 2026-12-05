"use client";

import { useState } from "react";
import { adminTextarea } from "@/components/admin/AdminFormStyles";
import { uploadAdminDownload } from "@/components/admin/upload-admin-file";
import { downloadLinkToken } from "@/lib/download-files";
import { cn } from "@/lib/cn";

type Props = {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  required?: boolean;
  className?: string;
};

export function AdminPlainTextWithFile({
  label,
  name,
  defaultValue = "",
  rows = 3,
  required,
  className,
}: Props) {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setSending(true);
    setError(null);
    try {
      const saved = await uploadAdminDownload(file);
      const typed = window.prompt("Texto do link para download", saved.name);
      if (typed === null) return;
      const line = downloadLinkToken(saved.url, typed || saved.name);
      setValue((current) => (current.trim() ? `${current.trimEnd()}\n${line}` : line));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível enviar o arquivo.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <textarea
        name={name}
        rows={rows}
        required={required}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={cn(adminTextarea, "font-sans", className)}
      />
      <label className="mt-2 inline-flex cursor-pointer text-xs font-semibold text-parish-700 underline">
        {sending ? "Enviando arquivo…" : "Anexar arquivo para download"}
        <input
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.txt,.csv,.rtf,application/pdf"
          className="sr-only"
          disabled={sending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void onFile(file);
          }}
        />
      </label>
      <p className="mt-1 text-xs text-parish-500">PDF, Word, Excel, PowerPoint ou texto, até 15 MB.</p>
      {error ? <p className="mt-1 text-xs font-medium text-red-700">{error}</p> : null}
    </div>
  );
}
