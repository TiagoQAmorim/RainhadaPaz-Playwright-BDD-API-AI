export async function uploadAdminImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/uploads/image", { method: "POST", body });
  const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!res.ok || !data?.url) {
    throw new Error(data?.error || "Não foi possível enviar a foto.");
  }
  return data.url;
}

export async function uploadAdminDownload(file: File): Promise<{ url: string; name: string }> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/uploads/file", { method: "POST", body });
  const data = (await res.json().catch(() => null)) as { url?: string; name?: string; error?: string } | null;
  if (!res.ok || !data?.url || !data.name) {
    throw new Error(data?.error || "Não foi possível enviar o arquivo.");
  }
  return { url: data.url, name: data.name };
}
