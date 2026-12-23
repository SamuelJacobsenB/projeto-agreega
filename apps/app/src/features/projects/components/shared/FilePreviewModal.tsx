import { useEffect, useState } from "react";

import { Download, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components";

type FilePreviewModalProps = {
  isOpen: boolean;
  title: string;
  fetchFile: () => Promise<Blob>;
  onClose: () => void;
};

export function FilePreviewModal({
  isOpen,
  title,
  fetchFile,
  onClose,
}: FilePreviewModalProps) {
  const [url, setUrl] = useState("");
  const [type, setType] = useState("");
  const [error, setError] = useState("");
  const isLoading = !url && !error;

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    let objectUrl = "";

    void fetchFile()
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
        setType(blob.type);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar o arquivo.");
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fetchFile, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Prévia de ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-background shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
          <h2 className="truncate text-sm font-semibold">{title}</h2>
          <div className="flex items-center gap-2">
            {url && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const anchor = document.createElement("a");
                  anchor.href = url;
                  anchor.download = title;
                  anchor.click();
                }}
              >
                <Download size={15} aria-hidden="true" />
                Baixar
              </Button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar prévia"
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center overflow-auto bg-muted/40 p-4">
          {isLoading ? (
            <LoaderCircle
              size={30}
              className="animate-spin text-muted-foreground"
            />
          ) : error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : type.startsWith("image/") ? (
            <img
              src={url}
              alt={`Prévia de ${title}`}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <iframe
              src={url}
              title={`Prévia de ${title}`}
              className="h-full w-full rounded-lg border border-border bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
