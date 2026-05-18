import { useEffect } from "react";
import { type AnyFieldMeta, type AnyFormState } from "@tanstack/react-form";

interface Props {
  meta: AnyFieldMeta;
  formState: AnyFormState;
  id?: string;
  onError?: (error: boolean) => void;
}

export function FieldError({ meta, formState, id, onError }: Props) {
  const showError =
    ((meta.isDirty && meta.isBlurred) || formState.submissionAttempts > 0) &&
    meta.errors.length > 0;

  useEffect(() => {
    onError?.(showError);
  }, [showError]);

  if (!showError) return null;
  return (
    <p
      className="text-xs font-medium text-destructive"
      id={id}
      aria-live="polite"
    >
      {meta.errors[0].message}
    </p>
  );
}
