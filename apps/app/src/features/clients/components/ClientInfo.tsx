import { InfoField } from "./InfoField";

import { formatCnpj, formatPhone } from "@/lib/formatters";

import type { Client } from "../types";

type Props = {
  client: Client;
};

export function ClientInfo({ client }: Props) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
      {client.client_type === "company" && (
        <>
          <InfoField label="Razão social" value={client.company_name} />

          <InfoField
            label="CNPJ"
            value={client.cnpj ? formatCnpj(client.cnpj) : null}
          />
        </>
      )}

      <InfoField label="E-mail" value={client.email} />

      <InfoField
        label="Telefone"
        value={client.phone ? formatPhone(client.phone) : null}
      />

      <InfoField label="Endereço" value={client.address} />
      <InfoField label="Cidade" value={client.city} />
      <InfoField label="Estado" value={client.state} />
    </div>
  );
}
