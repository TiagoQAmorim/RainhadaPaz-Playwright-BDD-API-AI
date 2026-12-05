import { describe, expect, it } from "vitest";
import {
  downloadExtension,
  downloadLinkToken,
  splitDownloadText,
  textWithDownloadLabels,
} from "./download-files";

describe("downloadExtension", () => {
  it("aceita PDF pelo conteúdo", () => {
    const bytes = new TextEncoder().encode("%PDF-1.4\n");
    expect(downloadExtension("regulamento.pdf", bytes)).toBe(".pdf");
  });

  it("recusa executável e html disfarçado de texto", () => {
    expect(downloadExtension("virus.exe", new Uint8Array([1, 2, 3]))).toBeNull();
    expect(downloadExtension("nota.txt", new TextEncoder().encode("<html><script>"))).toBeNull();
  });
});

describe("texto com arquivo", () => {
  it("mostra o nome na lista e o link no texto", () => {
    const token = downloadLinkToken("/uploads/1-abc.pdf", "Regulamento");
    expect(textWithDownloadLabels(`Leia ${token}`)).toBe("Leia Regulamento");
    expect(splitDownloadText(token)).toEqual([
      { type: "file", href: "/uploads/1-abc.pdf", label: "Regulamento" },
    ]);
  });
});
