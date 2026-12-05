import { splitDownloadText } from "@/lib/download-files";
import { cn } from "@/lib/cn";

type Props = {
  text: string;
  className?: string;
  linkClassName?: string;
};

/** Texto comum, com os arquivos anexados virando link de download. */
export function TextWithDownloads({ text, className, linkClassName }: Props) {
  const pieces = splitDownloadText(text);
  return (
    <span className={cn("whitespace-pre-wrap", className)}>
      {pieces.map((piece, index) =>
        piece.type === "text" ? (
          <span key={index}>{piece.text}</span>
        ) : (
          <a
            key={index}
            href={piece.href}
            download={piece.label}
            className={cn("font-semibold underline", linkClassName)}
          >
            {piece.label}
          </a>
        ),
      )}
    </span>
  );
}
