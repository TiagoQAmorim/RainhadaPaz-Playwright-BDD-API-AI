import { NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import { saveAdminImageUpload } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Sem permissão." }, { status: 401 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Não foi possível ler a foto." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json({ error: "Escolha uma foto." }, { status: 400 });
  }
  try {
    const url = await saveAdminImageUpload(file);
    return NextResponse.json({ url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível enviar a foto.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
