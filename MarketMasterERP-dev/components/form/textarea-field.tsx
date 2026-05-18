import React, { useState } from "react";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { FieldError } from "./field-error";
import { useFieldContext } from ".";

export interface Props extends React.ComponentProps<typeof Textarea> {
  label: string;
}

export function TextareaField({ label, ...props }: Props) {
  const field = useFieldContext<string>();
  const [isError, setIsError] = useState(false);
  const ariaDescribedBy = field.name + "Desc";

  return (
    <div>
      <Label htmlFor={field.name}>{label}</Label>
      <Textarea
        className="mt-2 mb-1"
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        {...props}
        id={field.name}
        value={field.state.value}
        aria-invalid={isError}
        aria-describedby={ariaDescribedBy}
      />
      <FieldError
        meta={field.state.meta}
        formState={field.form.state}
        id={ariaDescribedBy}
        onError={setIsError}
      />
    </div>
  );
}
