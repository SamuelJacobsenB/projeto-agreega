import { SearchBar, Select } from "@/components";

import { userRoleLabels } from "../constants";
import type { UserRole } from "../types";

type Props = {
  selectedRole: UserRole | null;
  onChangeSearch: (query: string) => void;
  onChangeRole: (role: UserRole | null) => void;
};

export function UserFilters({
  selectedRole,
  onChangeSearch,
  onChangeRole,
}: Props) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row">
      <SearchBar
        placeholder="Pesquisar usuários"
        onChange={onChangeSearch}
        className="flex-1"
      />

      <Select
        label="Filtrar por perfil"
        hideLabel
        containerClassName="sm:w-52"
        value={selectedRole ?? ""}
        onChange={(event) =>
          onChangeRole((event.target.value as UserRole) || null)
        }
      >
        <option value="">Todos os perfis</option>
        {(Object.keys(userRoleLabels) as UserRole[]).map((role) => (
          <option key={role} value={role}>
            {userRoleLabels[role]}
          </option>
        ))}
      </Select>
    </div>
  );
}
