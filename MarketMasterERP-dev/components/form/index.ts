import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { InputField } from "./input-field";
import { SubmitButton } from "./submit-button";
import { TextareaField } from "./textarea-field";
import { SelectField } from "./select-field";
import { RadioGroupField } from "./radio-group-field";
import { CheckboxField } from "./checkbox-field";
import { DateField } from "./date-field";
import { PhoneField } from "./phone-field";

export const { fieldContext, useFieldContext, formContext, useFormContext } =
  createFormHookContexts();

export const { useAppForm, withForm } = createFormHook({
  fieldComponents: {
    InputField,
    TextareaField,
    SelectField,
    RadioGroupField,
    CheckboxField,
    DateField,
    PhoneField,
  },
  formComponents: {
    SubmitButton,
  },
  fieldContext,
  formContext,
});
