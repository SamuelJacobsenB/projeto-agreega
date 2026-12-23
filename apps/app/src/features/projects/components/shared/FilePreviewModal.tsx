import { Download, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components";
import { useObjectUrl } from "@/hooks";

type Props = {
  isOpen: boolean;
  title: string;
  requestKey?: string;
  fetchFile: () => Promise<Blob>;
  onClose: () => void;
  sidePanel?: React.ReactNode;
};

export function FilePreviewModal({
  isOpen,
  title,
  requestKey,
  fetchFile,
  onClose,
  sidePanel,
}: Props) {
  const { url, type, error, isLoading } = useObjectUrl(
    fetchFile,
    requestKey ?? title,
    isOpen,
  );
  const errorMessage = error ? "Não foi possível carregar o arquivo." : "";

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
      <div
        className={`flex h-[90vh] w-full overflow-hidden rounded-2xl bg-background shadow-2xl ${
          sidePanel ? "max-w-7xl flex-col lg:flex-row" : "max-w-6xl flex-col"
        }`}
      >
        <div className="flex min-w-0 flex-1 flex-col">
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
            ) : errorMessage ? (
              <p role="alert" className="text-sm text-destructive">
                {errorMessage}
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

        {sidePanel && (
          <aside className="h-72 w-full shrink-0 border-t border-border lg:h-full lg:w-96 lg:border-t-0 lg:border-l">
            {sidePanel}
          </aside>
        )}
      </div>
    </div>
  );
}
