import { Eye, FileText, ShieldCheck, Trash2, Upload } from "lucide-react";

import { Button, FileInput } from "@/components";
import type { Document } from "@/features/documents";

import { approvalConfig } from "./constants";
import type { DocumentApproval, DocumentVersion } from "./types";

type Props = {
  document: Document;
  latestVersion?: DocumentVersion;
  latestApproval?: DocumentApproval;
  isStaff: boolean;
  hasPendingApproval: boolean;
  isUploading: boolean;
  isCreatingApproval: boolean;
  isDeleting: boolean;
  onOpen: (versionId: string) => void;
  onUpload: (file?: File) => void;
  onRequestApproval: () => void;
  onDelete: () => void;
};

export function DocumentCardHeader({
  document,
  latestVersion,
  latestApproval,
  isStaff,
  hasPendingApproval,
  isUploading,
  isCreatingApproval,
  isDeleting,
  onOpen,
  onUpload,
  onRequestApproval,
  onDelete,
}: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FileText size={20} aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="wrap-break-words text-sm font-semibold sm:text-base">
            {document.name}
          </h3>

          <p className="mt-1 text-xs text-muted-foreground capitalize">
            {document.document_type.replaceAll("_", " ")}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {latestVersion && (
              <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium">
                Versão {latestVersion.version}
              </span>
            )}

            {latestApproval ? (
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${approvalConfig[latestApproval.status].color}`}
              >
                {approvalConfig[latestApproval.status].label}
              </span>
            ) : (
              <span className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                Sem aprovação
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center xl:w-auto xl:shrink-0 xl:justify-end">
        {latestVersion && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full justify-center sm:w-auto"
            onClick={() => onOpen(latestVersion.id)}
          >
            <Eye size={15} aria-hidden="true" />
            Abrir documento
          </Button>
        )}

        {isStaff && (
          <>
            <div className="w-full *:w-full sm:w-auto">
              <FileInput
                size="sm"
                variant="outline"
                disabled={isUploading}
                onFileChange={onUpload}
              >
                <Upload size={15} aria-hidden="true" />
                {isUploading ? "Enviando..." : "Nova versão"}
              </FileInput>
            </div>

            {latestVersion && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="w-full justify-center sm:w-auto"
                disabled={isCreatingApproval || hasPendingApproval}
                onClick={onRequestApproval}
              >
                <ShieldCheck size={15} aria-hidden="true" />
                {hasPendingApproval ? "Aguardando" : "Solicitar aprovação"}
              </Button>
            )}

            <div className="flex justify-end border-t border-border pt-2 sm:ml-auto sm:border-0 sm:pt-0">
              <Button
                type="button"
                variant="ghost_destructive"
                size="sm"
                className="justify-center"
                disabled={isDeleting}
                onClick={onDelete}
                aria-label={`Excluir ${document.name}`}
                title="Excluir documento"
              >
                <Trash2 size={16} aria-hidden="true" />
                <span className="sm:hidden">Excluir documento</span>
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
