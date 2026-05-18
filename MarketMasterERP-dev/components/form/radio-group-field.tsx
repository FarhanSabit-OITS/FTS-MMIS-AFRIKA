import React, { ReactNode, useState } from "react";
import { Label } from "../ui/label";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { FieldError } from "./field-error";
import { useFieldContext } from ".";

type RadioOption = { label: string; value: string };
type Props = {
  label: string;
  options: RadioOption[];
  renderOption?: (option: RadioOption) => ReactNode;
} & React.ComponentProps<typeof RadioGroup>;

export function RadioGroupField({
  label,
  options,
  renderOption,
  ...props
}: Props) {
  const field = useFieldContext<string>();
  const [isError, setIsError] = useState(false);
  const ariaDescribedBy = field.name + "Desc";

  return (
    <div>
      <Label htmlFor={field.name}>{label}</Label>
      <RadioGroup
        className="mt-2 mb-1"
        {...props}
        id={field.name}
        defaultValue={field.state.value}
        onValueChange={field.handleChange}
        onBlur={field.handleBlur}
        aria-invalid={isError}
        aria-describedby={ariaDescribedBy}
      >
        {options.map((option) => (
          <React.Fragment key={option.value}>
            {renderOption ? (
              renderOption(option)
            ) : (
              <div className="flex items-center gap-2">
                <RadioGroupItem value={option.value} id={option.value} />
                <Label htmlFor={option.value} className="font-normal">
                  {option.label}
                </Label>
              </div>
            )}
          </React.Fragment>
        ))}
      </RadioGroup>
      <div>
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
