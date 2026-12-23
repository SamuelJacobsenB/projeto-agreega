import type { ComponentProps } from "react";

import { FileInput } from "@/components";

type Props = Omit<ComponentProps<typeof FileInput>, "accept">;

export function PhotoFileInput(props: Props) {
  return <FileInput {...props} accept="image/*" />;
}
