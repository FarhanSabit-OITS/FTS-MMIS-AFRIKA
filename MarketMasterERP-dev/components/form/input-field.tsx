import React, { useState } from "react";
import { Label } from "../ui/label";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { FieldError } from "./field-error";
import { useFieldContext } from ".";
import type { Input } from "../ui/input";
import { EyeIcon, EyeOffIcon, LucideIcon } from "lucide-react";
import clsx from "clsx";

export interface Props extends React.ComponentProps<typeof Input> {
  label: string;
  regex?: RegExp;
  prefixIcon?: LucideIcon;
}

export function InputField({
  label,
  prefixIcon: PrefixIcon,
  regex,
  type,
  className,
  ...props
}: Props) {
  const field = useFieldContext<string>();
  const [isError, setIsError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const ariaDescribedBy = field.name + "Desc";

  const inputType = type === "password" && showPassword ? "text" : type;

  return (
    <div>
      <Label htmlFor={field.name}>{label}</Label>

      <InputGroup className={clsx("mt-2 mb-1", className)}>
        {PrefixIcon && (
          <InputGroupAddon>
            <PrefixIcon />
          </InputGroupAddon>
        )}
        <InputGroupInput
          onChange={(e) => {
            const val = e.target.value;
            if (!regex || val === "" || regex.test(val)) {
              field.handleChange(val);
            }
          }}
          onBlur={field.handleBlur}
          {...props}
          type={inputType}
          id={field.name}
          value={field.state.value}
          aria-invalid={isError}
          aria-describedby={ariaDescribedBy}
        />
        {type === "password" && (
          <InputGroupAddon
            align="inline-end"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeIcon aria-label="toggle password view" />
            ) : (
              <EyeOffIcon aria-label="toggle password view" />
            )}
          </InputGroupAddon>
        )}
      </InputGroup>

      <FieldError
        meta={field.state.meta}
        formState={field.form.state}
        id={ariaDescribedBy}
        onError={setIsError}
      />
    </div>
  );
}
