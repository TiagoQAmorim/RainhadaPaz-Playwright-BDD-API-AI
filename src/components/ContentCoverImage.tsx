import Image from "next/image";
import { WorkImageLightbox } from "@/components/obra/WorkImageLightbox";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  alt?: string;
  className?: string;
  priority?: boolean;
  /** Abre a foto maior ao toque. Usado nas notícias e nos avisos. */
  zoom?: boolean;
};

/** Ilustração opcional de aviso, notícia ou página institucional. */
export function ContentCoverImage({ src, alt = "", className, priority, zoom = false }: Props) {
  const frame = cn(
    "relative mb-6 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-parish-100",
    className,
  );
  const image = (
    <Image
      src={src}
      alt={zoom ? "" : alt}
      fill
      priority={priority}
      className="object-cover"
      sizes="(max-width: 768px) 100vw, 720px"
      unoptimized={src.startsWith("/uploads/") || src.startsWith("/images/")}
    />
  );
  if (!zoom) return <figure className={frame}>{image}</figure>;
  return (
    <WorkImageLightbox src={src} alt={alt || "Foto"} className={cn(frame, "border-0 bg-transparent p-0")}>
      {image}
    </WorkImageLightbox>
  );
}
