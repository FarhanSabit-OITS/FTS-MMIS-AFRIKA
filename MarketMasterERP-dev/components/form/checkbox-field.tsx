import React, { useState } from "react";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import { FieldError } from "./field-error";
import { useFieldContext } from ".";

export function CheckboxField({
  children,
  ...props
}: React.ComponentProps<typeof Checkbox>) {
  const field = useFieldContext<boolean>();
  const [isError, setIsError] = useState(false);
  const ariaDescribedBy = field.name + "Desc";

  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-2 items-center">
      <Checkbox
        {...props}
        id={field.name}
        checked={field.state.value}
        onCheckedChange={(checked) => field.handleChange(checked === true)}
        onBlur={field.handleBlur}
        aria-invalid={isError}
        aria-describedby={ariaDescribedBy}
      />
      <Label htmlFor={field.name}>{children}</Label>
      <span></span> {/* Placeholder for layout purpose */}
      <FieldError
        meta={field.state.meta}
        formState={field.form.state}
        id={ariaDescribedBy}
        onError={setIsError}
      />
    </div>
  );
}
