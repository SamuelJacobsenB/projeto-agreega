import { Input } from "@/components";
import { formatCnpj, formatPhone } from "@/lib/formatters";

export type ClientFieldsValues = {
  companyName: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
};

type Props = {
  clientType: "company" | "individual";
  form: ClientFieldsValues;
  onChange: (field: keyof ClientFieldsValues, value: string) => void;
};

export function ClientFields({ clientType, form, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-4 p-5 sm:grid-cols-6">
      {clientType === "company" && (
        <>
          <div className="sm:col-span-4">
            <Input
              label="Razão social"
              value={form.companyName}
              onChange={(event) => onChange("companyName", event.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <Input
              label="CNPJ"
              value={formatCnpj(form.cnpj)}
              onChange={(event) => onChange("cnpj", event.target.value)}
            />
          </div>
        </>
      )}

      <div className="sm:col-span-3">
        <Input
          label="E-mail"
          type="email"
          value={form.email}
          onChange={(event) => onChange("email", event.target.value)}
        />
      </div>

      <div className="sm:col-span-3">
        <Input
          label="Telefone"
          value={formatPhone(form.phone)}
          onChange={(event) => onChange("phone", event.target.value)}
        />
      </div>

      <div className="sm:col-span-4">
        <Input
          label="Endereço"
          value={form.address}
          onChange={(event) => onChange("address", event.target.value)}
        />
      </div>

      <div className="sm:col-span-1">
        <Input
          label="Cidade"
          value={form.city}
          onChange={(event) => onChange("city", event.target.value)}
        />
      </div>

      <div className="sm:col-span-1">
        <Input
          label="UF"
          value={form.state}
          maxLength={2}
          onChange={(event) =>
            onChange("state", event.target.value.toUpperCase())
          }
        />
      </div>
    </div>
  );
}
