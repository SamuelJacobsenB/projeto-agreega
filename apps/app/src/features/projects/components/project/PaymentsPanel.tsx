import { useState } from "react";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import {
  Button,
  EmptyState,
  ErrorFallback,
  Input,
  Loader,
  LoadingFallback,
  Modal,
  PageHeader,
  Select,
} from "@/components";
import {
  type Payment,
  type PaymentStatus,
  useCreatePayment,
  useProjectPayments,
  useUpdatePayment,
} from "@/features/payments";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { formatDate } from "../../utils";

const paymentStatus: Record<PaymentStatus, string> = {
  pending: "Pendente",
  paid: "Pago",
  overdue: "Atrasado",
  cancelled: "Cancelado",
};

const statusStyles: Record<PaymentStatus, string> = {
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  paid: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  overdue: "bg-red-500/10 text-red-600 dark:text-red-400",
  cancelled: "bg-muted text-muted-foreground",
};

const statusIcons = {
  pending: Clock3,
  paid: CheckCircle2,
  overdue: AlertCircle,
  cancelled: XCircle,
};

const statusOrder: Record<PaymentStatus, number> = {
  overdue: 0,
  pending: 1,
  cancelled: 2,
  paid: 3,
};

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function sortPayments(payments: Payment[]) {
  return [...payments].sort((a, b) => {
    const statusDifference = statusOrder[a.status] - statusOrder[b.status];

    if (statusDifference !== 0) return statusDifference;

    if (a.due_date && b.due_date) {
      return a.due_date.localeCompare(b.due_date);
    }

    if (a.due_date) return -1;
    if (b.due_date) return 1;

    return 0;
  });
}

type PaymentsPanelProps = {
  projectId: string;
  isStaff: boolean;
};

export function PaymentsPanel({ projectId, isStaff }: PaymentsPanelProps) {
  const { notify } = useToast();

  const { payments, isLoading, error, refetch } = useProjectPayments(projectId);

  const { createPayment, isPending: isCreatePaymentPending } =
    useCreatePayment();

  const { updatePayment, isPending: isUpdatePaymentPending } =
    useUpdatePayment();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");

  function resetForm() {
    setDescription("");
    setAmount("");
    setDueDate("");
  }

  function closeModal() {
    if (isCreatePaymentPending) return;

    setIsModalOpen(false);
    resetForm();
  }

  async function handleCreatePayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await createPayment({
        project_id: projectId,
        description: description.trim(),
        amount: Number(amount),
        due_date: dueDate || null,
      });

      resetForm();
      setIsModalOpen(false);
      notify.success("Pagamento cadastrado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function changeStatus(id: string, status: PaymentStatus) {
    try {
      await updatePayment({ id, dto: { status } });
      notify.success("Status atualizado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  const sortedPayments = sortPayments(payments);

  return (
    <section className="space-y-5">
      <PageHeader
        title="Pagamentos"
        description="Parcelas e vencimentos vinculados ao projeto."
        size="sm"
        actions={
          isStaff && (
            <Button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={isCreatePaymentPending}
              size="sm"
            >
              + Adicionar pagamento
            </Button>
          )
        }
      />

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando pagamentos"
          description="Estamos buscando os pagamentos deste projeto."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar os pagamentos"
          description="Ocorreu um erro ao buscar os pagamentos deste projeto."
          onRetry={() => void refetch()}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          title="Nenhum pagamento"
          description="Não há parcelas cadastradas para este projeto."
        />
      ) : (
        <div className="grid gap-2.5">
          {sortedPayments.map((payment) => {
            const StatusIcon = statusIcons[payment.status];
            const isPaid = payment.status === "paid";

            return (
              <article
                key={payment.id}
                className={`rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/30 ${
                  isPaid ? "opacity-75" : ""
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${statusStyles[payment.status]}`}
                    >
                      <StatusIcon size={18} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="wrap-break-words text-sm font-medium">
                        {payment.description}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={13} />

                          {payment.due_date
                            ? formatDate(payment.due_date)
                            : "Sem vencimento"}
                        </span>

                        {isPaid && payment.paid_at && (
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={13} />
                            Pago em {formatDate(payment.paid_at)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 sm:justify-end sm:border-0 sm:pt-0">
                    <span className="text-sm font-medium text-foreground tabular-nums">
                      R$ {formatCurrency(payment.amount)}
                    </span>

                    {isStaff ? (
                      <Select
                        aria-label={`Status de ${payment.description}`}
                        value={payment.status}
                        onChange={(event) =>
                          void changeStatus(
                            payment.id,
                            event.target.value as PaymentStatus,
                          )
                        }
                        disabled={isUpdatePaymentPending}
                        containerClassName="w-36"
                      >
                        {Object.entries(paymentStatus).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[payment.status]}`}
                      >
                        <StatusIcon size={13} />
                        {paymentStatus[payment.status]}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <form onSubmit={handleCreatePayment} className="space-y-5">
          <div>
            <h3 className="text-lg font-semibold">Adicionar pagamento</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Cadastre uma parcela ou cobrança vinculada ao projeto.
            </p>
          </div>

          <div className="space-y-4">
            <Input
              label="Descrição"
              placeholder="Ex.: Primeira parcela"
              required
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

            <Input
              label="Valor (R$)"
              type="number"
              placeholder="0,00"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />

            <Input
              label="Vencimento"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={isCreatePaymentPending}
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={
                isCreatePaymentPending ||
                !description.trim() ||
                !amount ||
                Number(amount) <= 0
              }
            >
              {isCreatePaymentPending ? <Loader /> : "Cadastrar pagamento"}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
