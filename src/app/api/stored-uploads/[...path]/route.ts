import { readFile, stat } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { DOWNLOAD_MAX_BYTES, DOWNLOAD_MIME } from "@/lib/download-files";
import { persistentUploadRoot, publicUploadRoot } from "@/lib/upload-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

function resolveInside(root: string, parts: string[]): string | null {
  if (parts.length === 0 || parts.length > 4) return null;
  if (parts.some((part) => part !== path.basename(part) || part === "." || part === "..")) return null;
  const full = path.resolve(root, ...parts);
  const base = path.resolve(root);
  if (full !== base && !full.startsWith(base + path.sep)) return null;
  return full;
}

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params;
  const ext = path.extname(parts.at(-1) ?? "").toLowerCase();
  const type = MIME[ext] ?? DOWNLOAD_MIME[ext];
  if (!type) return new NextResponse("Tipo não permitido", { status: 415 });
  const downloadName = path.basename(parts.at(-1) ?? "arquivo");

  const roots = [persistentUploadRoot(), publicUploadRoot()];
  const seen = new Set<string>();
  for (const root of roots) {
    const resolvedRoot = path.resolve(root);
    if (seen.has(resolvedRoot)) continue;
    seen.add(resolvedRoot);
    const file = resolveInside(root, parts);
    if (!file) continue;
    try {
      const info = await stat(file);
      if (!info.isFile() || info.size > DOWNLOAD_MAX_BYTES) continue;
      const bytes = await readFile(file);
      const headers: Record<string, string> = {
        "Content-Type": type,
        "Content-Length": String(info.size),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      };
      if (DOWNLOAD_MIME[ext]) {
        headers["Content-Disposition"] = `attachment; filename="${downloadName.replace(/"/g, "")}"`;
      }
      return new NextResponse(new Uint8Array(bytes), { headers });
    } catch {
      continue;
    }
  }

  return new NextResponse("Não encontrado", { status: 404 });
}
