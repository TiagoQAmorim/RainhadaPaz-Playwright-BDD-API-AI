/** Arquivos que o visitante pode baixar. Sem HTML, SVG nem executável. */
export const DOWNLOAD_MAX_BYTES = 25 * 1024 * 1024;

export const DOWNLOAD_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".odt": "application/vnd.oasis.opendocument.text",
  ".ods": "application/vnd.oasis.opendocument.spreadsheet",
  ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".rtf": "application/rtf",
};

const ZIP_EXT = new Set([".docx", ".xlsx", ".pptx", ".odt", ".ods"]);
const OLE_EXT = new Set([".doc", ".xls", ".ppt"]);
const TEXT_EXT = new Set([".txt", ".csv"]);

const TOKEN = /\[\[(\/uploads\/[A-Za-z0-9._-]+)\|([^\]]{1,80})\]\]/g;

export function downloadExtension(filename: string, bytes: Uint8Array): string | null {
  const ext = extensionOf(filename);
  if (!ext || !DOWNLOAD_MIME[ext]) return null;
  if (bytes.length === 0 || bytes.length > DOWNLOAD_MAX_BYTES) return null;
  if (ext === ".pdf") return startsWith(bytes, [0x25, 0x50, 0x44, 0x46]) ? ext : null;
  if (ext === ".rtf") return startsAscii(bytes, "{\\rtf") ? ext : null;
  if (ZIP_EXT.has(ext)) return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) ? ext : null;
  if (OLE_EXT.has(ext)) return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0]) ? ext : null;
  if (TEXT_EXT.has(ext)) return looksLikePlainText(bytes) ? ext : null;
  return null;
}

export function downloadLinkToken(url: string, label: string): string {
  const safeLabel = label.replace(/[|\]\r\n<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return `[[${url}|${safeLabel || "Arquivo"}]]`;
}

/** Tira o marcador e deixa só o nome, para listas e resumos. */
export function textWithDownloadLabels(text: string): string {
  return text.replace(TOKEN, "$2");
}

export type DownloadPiece =
  | { type: "text"; text: string }
  | { type: "file"; href: string; label: string };

export function splitDownloadText(text: string): DownloadPiece[] {
  const pieces: DownloadPiece[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const start = match.index ?? 0;
    const href = match[1] ?? "";
    const label = (match[2] ?? "").trim();
    const ext = extensionOf(href);
    if (start > last) pieces.push({ type: "text", text: text.slice(last, start) });
    if (ext && DOWNLOAD_MIME[ext] && label) pieces.push({ type: "file", href, label });
    else pieces.push({ type: "text", text: label || match[0] });
    last = start + match[0].length;
  }
  if (last < text.length) pieces.push({ type: "text", text: text.slice(last) });
  return pieces;
}

function extensionOf(name: string): string {
  const base = name.trim().split(/[?#]/)[0] ?? "";
  const dot = base.lastIndexOf(".");
  if (dot < 0) return "";
  return base.slice(dot).toLowerCase();
}

function startsWith(bytes: Uint8Array, magic: number[]): boolean {
  if (bytes.length < magic.length) return false;
  return magic.every((value, index) => bytes[index] === value);
}

function startsAscii(bytes: Uint8Array, text: string): boolean {
  if (bytes.length < text.length) return false;
  for (let i = 0; i < text.length; i++) {
    if (bytes[i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

function looksLikePlainText(bytes: Uint8Array): boolean {
  const sample = bytes.subarray(0, Math.min(bytes.length, 4096));
  for (const byte of sample) {
    if (byte === 0) return false;
  }
  const head = new TextDecoder().decode(sample.subarray(0, 80)).trim().toLowerCase();
  if (
    head.startsWith("<!doctype") ||
    head.startsWith("<html") ||
    head.startsWith("<script") ||
    head.startsWith("<?php") ||
    head.startsWith("<svg")
  ) {
    return false;
  }
  return true;
}
