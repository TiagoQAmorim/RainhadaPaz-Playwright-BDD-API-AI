import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { saveAdminDownload } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function displayName(filename: string): string {
  const base = filename.split(/[/\\]/).pop()?.trim() || "Arquivo";
  return base.replace(/[|\]\r\n<>]/g, " ").replace(/\s+/g, " ").slice(0, 80);
}

export async function POST(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Sem permissão." }, { status: 401 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Não foi possível ler o arquivo." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json({ error: "Escolha um arquivo." }, { status: 400 });
  }
  try {
    const url = await saveAdminDownload(file);
    return NextResponse.json({ url, name: displayName(file.name) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível enviar o arquivo.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
