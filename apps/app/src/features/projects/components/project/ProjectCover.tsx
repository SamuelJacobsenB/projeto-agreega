import { Building2 } from "lucide-react";

import { projectImageService } from "@/features/project-images";
import { useObjectUrl } from "@/hooks";

type Props = {
  projectName: string;
  coverId?: string;
  className?: string;
};

export function ProjectCover({ projectName, coverId, className }: Props) {
  const {
    url: imageUrl,
    error,
    markError,
  } = useObjectUrl(
    () => projectImageService.getFile(coverId ?? ""),
    coverId ?? "",
    !!coverId,
  );
  const hasImage = !!imageUrl && !error;

  return (
    <div
      className={`relative aspect-video overflow-hidden bg-muted ${className ?? ""}`}
    >
      {hasImage ? (
        <img
          src={imageUrl}
          alt={`Capa do projeto ${projectName}`}
          className="size-full object-cover"
          loading="lazy"
          onError={markError}
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-linear-to-br from-primary/10 via-muted to-primary/20">
          <Building2
            size={42}
            className="text-muted-foreground/60"
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}
