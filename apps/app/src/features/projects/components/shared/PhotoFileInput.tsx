import type { ComponentProps } from "react";

import { FileInput } from "@/components";

type PhotoFileInputProps = Omit<
  ComponentProps<typeof FileInput>,
  "accept"
>;

export function PhotoFileInput(props: PhotoFileInputProps) {
  return <FileInput {...props} accept="image/*" />;
}
