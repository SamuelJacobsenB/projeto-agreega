import { useEffect, useState } from "react";

import { Building2 } from "lucide-react";

import { projectImageService } from "@/features/project-images";

type ProjectCoverProps = {
  projectName: string;
  coverId?: string;
  className?: string;
};

export function ProjectCover({
  projectName,
  coverId,
  className,
}: ProjectCoverProps) {
  const [loadedCover, setLoadedCover] = useState({
    coverId: "",
    url: "",
    hasError: false,
  });

  useEffect(() => {
    if (!coverId) return;

    let active = true;
    let objectUrl = "";

    void projectImageService
      .getFile(coverId)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setLoadedCover({ coverId, url: objectUrl, hasError: false });
      })
      .catch(() => {
        if (active) {
          setLoadedCover({ coverId, url: "", hasError: true });
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [coverId]);

  const isCurrentCover = loadedCover.coverId === coverId;
  const imageUrl = isCurrentCover ? loadedCover.url : "";
  const hasImage = isCurrentCover && !loadedCover.hasError && imageUrl;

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
          onError={() =>
            setLoadedCover({ coverId: coverId ?? "", url: "", hasError: true })
          }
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
