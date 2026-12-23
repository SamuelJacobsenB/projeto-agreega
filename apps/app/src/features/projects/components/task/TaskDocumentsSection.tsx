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
  useTaskDocuments,
  type DocumentType,
} from "@/features/documents";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { DocumentCard } from "../documents/DocumentCard";

type TaskDocumentsSectionProps = {
  projectId: string;
  stageId: string;
  taskId: string;
  isStaff: boolean;
};

export function TaskDocumentsSection({
  projectId,
  stageId,
  taskId,
  isStaff,
}: TaskDocumentsSectionProps) {
  const { notify } = useToast();

  const { documents, isLoading, error, refetch } = useTaskDocuments(taskId);

  const { createDocument, isPending: isCreatingDocument } = useCreateDocument();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [documentType, setDocumentType] = useState<DocumentType>("other");

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) return;

    try {
      await createDocument({
        project_id: projectId,
        stage_id: stageId,
        task_id: taskId,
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
        title="Documentos da tarefa"
        description="Acompanhe e acesse os documentos vinculados a esta tarefa."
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
          description="Estamos buscando os documentos desta tarefa."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar os documentos"
          description="Ocorreu um erro ao buscar os documentos desta tarefa."
          onRetry={() => void refetch()}
        />
      ) : documents.length === 0 ? (
        <EmptyState
          title="Nenhum documento"
          description="Os documentos desta tarefa aparecerão aqui."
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
            if (isCreatingDocument) return;
            setIsCreateOpen(false);
            setName("");
            setDocumentType("other");
          }}
        >
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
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
              disabled={isCreatingDocument}
            />

            <Select
              label="Tipo"
              value={documentType}
              onChange={(event) =>
                setDocumentType(event.target.value as DocumentType)
              }
              disabled={isCreatingDocument}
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
              disabled={isCreatingDocument || !name.trim()}
            >
              {isCreatingDocument ? "Cadastrando..." : "Cadastrar"}
            </Button>
          </form>
        </Modal>
      )}
    </section>
  );
}
