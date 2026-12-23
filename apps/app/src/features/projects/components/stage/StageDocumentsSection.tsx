import { useState, type FormEvent } from "react";

import {
  Button,
  EmptyState,
  ErrorFallback,
  Input,
  LoadingFallback,
  Modal,
  PageHeader,
  Select,
} from "@/components";
import {
  useCreateDocument,
  useStageDocuments,
  type DocumentType,
} from "@/features/documents";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { DocumentCard } from "../documents/DocumentCard";

type Props = {
  projectId: string;
  stageId: string;
  isStaff: boolean;
};

export function StageDocumentsSection({ projectId, stageId, isStaff }: Props) {
  const { notify } = useToast();

  const { documents, isLoading, error, refetch } = useStageDocuments(stageId);

  const { createDocument, isPending: isCreateDocumentPending } =
    useCreateDocument();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [documentType, setDocumentType] = useState<DocumentType>("other");

  async function handleCreateDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) return;

    try {
      await createDocument({
        project_id: projectId,
        stage_id: stageId,
        name: trimmedName,
        document_type: documentType,
        status: "draft",
      });
      setName("");
      setDocumentType("other");
      notify.success("Documento cadastrado.");
      setIsCreateOpen(false);
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <section className="space-y-4">
      <PageHeader
        title="Documentos da etapa"
        description="Acompanhe o andamento e acesse os detalhes de cada documento."
        size="sm"
        actions={
          isStaff && (
            <Button size="sm" onClick={() => setIsCreateOpen(true)}>
              + Adicionar documento
            </Button>
          )
        }
      />

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando documentos"
          description="Estamos buscando os documentos desta etapa."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar os documentos"
          description="Ocorreu um erro ao buscar os documentos desta etapa."
          onRetry={() => void refetch()}
        />
      ) : documents.length === 0 ? (
        <EmptyState
          title="Nenhum documento"
          description="Os documentos desta etapa aparecerão aqui."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {documents.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
              isStaff={isStaff}
            />
          ))}
        </div>
      )}

      {isStaff && (
        <Modal
          isOpen={isCreateOpen}
          onClose={() => {
            if (isCreateDocumentPending) return;
            setIsCreateOpen(false);
            setName("");
            setDocumentType("other");
          }}
        >
          <form onSubmit={handleCreateDocument} className="flex flex-col gap-4">
            <PageHeader
              title="Adicionar novo documento"
              description="Preencha o formulário abaixo para criar um documento."
              size="sm"
            />

            <Input
              label="Nome do documento"
              placeholder="Nome do documento"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={isCreateDocumentPending}
            />
            <Select
              label="Tipo"
              value={documentType}
              onChange={(event) =>
                setDocumentType(event.target.value as DocumentType)
              }
              disabled={isCreateDocumentPending}
            >
              <option value="contract">Contrato</option>
              <option value="project">Projeto</option>
              <option value="technical_drawing">Desenho técnico</option>
              <option value="report">Relatório</option>
              <option value="budget">Orçamento</option>
              <option value="license">Licença</option>
              <option value="certificate">Certificado</option>
              <option value="other">Outro</option>
            </Select>
            <Button
              type="submit"
              className="self-end"
              disabled={isCreateDocumentPending || !name.trim()}
            >
              Cadastrar
            </Button>
          </form>
        </Modal>
      )}
    </section>
  );
}
