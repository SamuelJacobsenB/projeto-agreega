import { Search } from "lucide-react";
import { useId } from "react";

type Props = {
  placeholder?: string;
  onChange: (query: string) => void;
  className?: string;
};

export function SearchBar({
  placeholder = "Pesquisar",
  onChange,
  className = "",
}: Props) {
  const inputId = useId();

  return (
    <div
      className={`flex h-10 w-full items-center gap-2 rounded-lg border border-border bg-background px-3 transition-colors focus-within:border-primary ${className}`}
    >
      <input
        id={inputId}
        type="search"
        onChange={(event) => onChange(event.target.value.trim().toLowerCase())}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />

      <label
        htmlFor={inputId}
        className="flex cursor-pointer items-center"
        aria-label="Pesquisar"
      >
        <Search size={18} className="text-muted-foreground" />
      </label>
    </div>
  );
}
