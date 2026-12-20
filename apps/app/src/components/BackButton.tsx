import { useNavigate } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import { Button } from "./Button";

type Props = {
  to?: string;
  label?: string;
};

export function BackButton({ to, label = "Voltar" }: Props) {
  const navigate = useNavigate();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className="group"
    >
      <ArrowLeft
        size={14}
        className="transition-transform group-hover:-translate-x-1"
      />

      {label}
    </Button>
  );
}
