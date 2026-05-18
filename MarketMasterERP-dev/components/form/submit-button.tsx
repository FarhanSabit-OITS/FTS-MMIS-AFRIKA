import React from "react";
import { useStore } from "@tanstack/react-form";
import { Button } from "../ui/button";
import { useFormContext } from ".";

export function SubmitButton({
  loading,
  ...props
}: React.ComponentProps<typeof Button>) {
  const form = useFormContext();
  const [isSubmitting] = useStore(form.store, (state) => [state.isSubmitting]);

  return <Button loading={loading || isSubmitting} {...props} type="submit" />;
}
