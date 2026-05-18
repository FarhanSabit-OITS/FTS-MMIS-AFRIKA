import React, { useState } from "react";
import { Label } from "../ui/label";
import { PhoneInput } from "../ui/phone-input";
import { FieldError } from "./field-error";
import { useFieldContext } from ".";

export interface Props extends React.ComponentProps<typeof PhoneInput> {
  label: string;
}

export function PhoneField({ label, ...props }: Props) {
  const field = useFieldContext<string>();
  const [isError, setIsError] = useState(false);
  const ariaDescribedBy = field.name + "Desc";

  return (
    <div>
      <Label className="mb-2" htmlFor={field.name}>
        {label}
      </Label>
      <PhoneInput
        {...props}
        id={field.name}
        value={field.state.value}
        onChange={(val) => field.handleChange(val)}
        onBlur={field.handleBlur}
        aria-invalid={isError}
        aria-describedby={ariaDescribedBy}
      />
      <div className="mt-1">
        <FieldError
          meta={field.state.meta}
          formState={field.form.state}
          id={ariaDescribedBy}
          onError={setIsError}
        />
      </div>
    </div>
  );
}
