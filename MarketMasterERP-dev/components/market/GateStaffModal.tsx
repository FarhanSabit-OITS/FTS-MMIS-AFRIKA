import { useAppForm } from "../form";
import z from "zod";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MarketQuery } from "@/gateway/market/market.query";
import { GateStaffRequest } from "@/types/market/request";
import { OperatingDays } from "@/types/market/dto";
import { titleCase } from "@/lib/utils";
import { MarketMutation } from "@/gateway/market/market.mutation";
import { isValidPhoneNumber } from "react-phone-number-input";

type GateStaffModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: GateStaffRequest;
};

export function GateStaffModal({
  open,
  onOpenChange,
  initialValues,
}: GateStaffModalProps) {
  const queryClient = useQueryClient();
  const { data: markets = [] } = useQuery(MarketQuery.nameList());

  const { mutateAsync: createGateStaff } = useMutation({
    ...MarketMutation.createGateStaff,
    onSuccess: () => {
      onOpenChange(false);
      refreshGateStaff();
    },
  });
  const { mutateAsync: updateGateStaff } = useMutation({
    ...MarketMutation.updateGateStaff,
    onSuccess: () => {
      onOpenChange(false);
      refreshGateStaff();
    },
  });

  const marketOptions = markets.map((market) => ({
    value: market.id,
    label: market.name,
  }));
  const workingDaysOptions = Object.values(OperatingDays).map((day) => ({
    value: day,
    label: titleCase(day),
  }));

  const form = useAppForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      email: initialValues?.email ?? "",
      phone: initialValues?.phone ?? "",
      marketId: initialValues?.marketId ?? "",
      start: initialValues?.workingHours.start ?? "",
      end: initialValues?.workingHours.end ?? "",
      days: initialValues?.workingHours.days ?? [],
      canScanTokens: initialValues?.permissions.canScanTokens ?? false,
      canViewReports: initialValues?.permissions.canViewReports ?? false,
      canIssueGuestPass: initialValues?.permissions.canIssueGuestPass ?? false,
    },
    validators: {
      onChange: z.object({
        name: z.string().min(1, "Please enter a valid name."),
        email: z.string().min(1, "Please enter a valid email."),
        phone: z
          .string()
          .refine(isValidPhoneNumber, "Please enter a valid phone number."),
        marketId: z.string().min(1, "Please enter a valid market ID."),
        start: z.string().min(1, "Please enter a valid start time."),
        end: z.string().min(1, "Please enter a valid end time."),
        days: z.array(
          z.enum(OperatingDays),
          "Please select valid working days.",
        ),
        canScanTokens: z.boolean(),
        canViewReports: z.boolean(),
        canIssueGuestPass: z.boolean(),
      }),
    },
    onSubmit: async ({ value }) => {
      const body: GateStaffRequest = {
        ...value,
        workingHours: {
          start: value.start,
          end: value.end,
          days: value.days,
        },
        permissions: {
          canScanTokens: value.canScanTokens,
          canViewReports: value.canViewReports,
          canIssueGuestPass: value.canIssueGuestPass,
        },
      };
      if (initialValues?.id) {
        await updateGateStaff({ id: initialValues.id, ...body });
      } else {
        await createGateStaff(body);
      }
    },
  });

  function refreshGateStaff() {
    queryClient.invalidateQueries(MarketQuery.gateStaff);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Edit Gate Staff" : "Create Gate Staff"}
          </DialogTitle>
          <DialogDescription>
            Enter the gate staff details below.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-3"
        >
          <form.AppField name="name">
            {(field) => (
              <field.InputField
                label="Name"
                placeholder="Enter the user name"
              />
            )}
          </form.AppField>

          <form.AppField name="email">
            {(field) => (
              <field.InputField
                label="Email"
                type="email"
                placeholder="Enter the email address"
              />
            )}
          </form.AppField>

          <form.AppField name="phone">
            {(field) => (
              <field.PhoneField
                label="Phone"
                defaultCountry="UG"
                international
                className="bg-slate-50"
                countryCallingCodeEditable={false}
                countrySelectProps={{ disabled: true }}
              />
            )}
          </form.AppField>

          <form.AppField name="marketId">
            {(field) => (
              <field.SelectField
                label="Market"
                placeholder="Select the market"
                options={marketOptions}
              />
            )}
          </form.AppField>

          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="start">
              {(field) => (
                <field.InputField
                  type="time"
                  label="Starting Time"
                  placeholder="Select the starting time"
                />
              )}
            </form.AppField>

            <form.AppField name="end">
              {(field) => (
                <field.InputField
                  type="time"
                  label="Ending Time"
                  placeholder="Select the ending time"
                />
              )}
            </form.AppField>
          </div>

          <form.AppField name="days">
            {(field) => (
              <field.SelectField
                label="Working Days"
                options={workingDaysOptions}
                multiple
              />
            )}
          </form.AppField>

          <form.AppField name="canIssueGuestPass">
            {(field) => (
              <field.CheckboxField>Issue Guest Pass</field.CheckboxField>
            )}
          </form.AppField>

          <form.AppField name="canScanTokens">
            {(field) => <field.CheckboxField>Scan Tokens</field.CheckboxField>}
          </form.AppField>

          <form.AppField name="canViewReports">
            {(field) => <field.CheckboxField>View Reports</field.CheckboxField>}
          </form.AppField>

          <DialogFooter>
            <DialogClose>
              <Button variant="outline" onClick={() => form.reset()}>
                Cancel
              </Button>
            </DialogClose>
            <form.AppForm>
              <form.SubmitButton>
                {initialValues ? "Update" : "Create"}
              </form.SubmitButton>
            </form.AppForm>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
