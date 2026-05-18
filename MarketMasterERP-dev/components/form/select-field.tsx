import React, { useState } from "react";
import clsx from "clsx";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FieldError } from "./field-error";
import { useFieldContext } from ".";

export interface Props extends React.ComponentProps<typeof Select> {
  label: string;
  options: Array<{ label: string; value: string }>;
  placeholder?: string;
  className?: string;
  containerClassName?: string;
}

export function SelectField({
  label,
  options,
  placeholder,
  containerClassName,
  className,
  ...props
}: Props) {
  const field = useFieldContext<string>();
  const [isError, setIsError] = useState(false);
  const ariaDescribedBy = field.name + "Desc";

  return (
    <div className={containerClassName}>
      <Label htmlFor={field.name} className="shrink-0">
        {label}
      </Label>
      <Select
        {...props}
        items={options}
        value={field.state.value}
        onValueChange={(value) => field.handleChange(value as string)}
      >
        <SelectTrigger
          className={clsx("mt-2 mb-1 w-full", className)}
          id={field.name}
          onBlur={field.handleBlur}
          aria-invalid={isError}
          aria-describedby={ariaDescribedBy}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError
        meta={field.state.meta}
        formState={field.form.state}
        id={ariaDescribedBy}
        onError={setIsError}
      />
    </div>
  );
}
