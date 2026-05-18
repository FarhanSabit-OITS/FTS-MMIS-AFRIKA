import { useState } from "react";
import { clsx } from "clsx";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { FieldError } from "./field-error";
import { useFieldContext } from ".";
import type { ComponentProps } from "react";

export type Props = {
  label: string;
  placeholder?: string;
  startMonth?: ComponentProps<typeof Calendar>["startMonth"];
  endMonth?: ComponentProps<typeof Calendar>["endMonth"];
};

export function DateField({
  label,
  placeholder = "",
  startMonth,
  endMonth,
}: Props) {
  const field = useFieldContext<string | undefined>();
  const [isError, setIsError] = useState(false);
  const ariaDescribedBy = field.name + "Desc";

  return (
    <div>
      <Label htmlFor={field.name}>{label}</Label>
      <Popover>
        <PopoverTrigger className="w-full">
          <Button
            variant="outline"
            id={field.name}
            className={clsx(
              "w-full justify-between font-normal mt-2 mb-1 bg-transparent border-input",
              {
                "text-muted-foreground": !field.state.value,
              },
            )}
            aria-invalid={isError}
            aria-describedby={ariaDescribedBy}
          >
            {field.state.value
              ? format(field.state.value, "MMMM d, yyyy")
              : placeholder}
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            captionLayout="dropdown"
            mode="single"
            startMonth={startMonth}
            endMonth={endMonth}
            selected={
              field.state.value ? new Date(field.state.value) : undefined
            }
            onSelect={(date) =>
              field.handleChange(date ? format(date, "yyyy-MM-dd") : undefined)
            }
          />
        </PopoverContent>
      </Popover>
      <FieldError
        meta={field.state.meta}
        formState={field.form.state}
        id={ariaDescribedBy}
        onError={setIsError}
      />
    </div>
  );
}
