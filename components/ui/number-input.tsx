"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";

type NumberInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "type"
> & {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
};

/**
 * Controlled numeric input that keeps the form value as a real `number`
 * (or `undefined` when empty) so Zod schemas can use `z.number()` without the
 * coerce/default input↔output type divergence.
 */
export function NumberInput({ value, onChange, ...props }: NumberInputProps) {
  return (
    <Input
      type="number"
      inputMode="decimal"
      value={value ?? ""}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === "") {
          onChange(undefined);
          return;
        }
        const n = Number(raw);
        onChange(Number.isNaN(n) ? undefined : n);
      }}
      {...props}
    />
  );
}
