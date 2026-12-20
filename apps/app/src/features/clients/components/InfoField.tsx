type Props = {
  label: string;
  value?: string | null;
};

export function InfoField({ label, value }: Props) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>

      <p className="truncate text-sm font-medium">
        {value || (
          <span className="font-normal text-muted-foreground">
            Não informado
          </span>
        )}
      </p>
    </div>
  );
}
