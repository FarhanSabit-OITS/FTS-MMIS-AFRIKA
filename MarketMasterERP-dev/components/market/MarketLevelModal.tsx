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
import { UNSIGNED_INTEGER } from "@/lib/regex";
import { Button } from "../ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MarketQuery } from "@/gateway/market/market.query";
import { MarketLevelRequest } from "@/types/market/request";
import { MarketLevelAccessType } from "@/types/market/dto";
import { MarketMutation } from "@/gateway/market/market.mutation";
import { Option } from "@/types/ui";
import { MarketLevelFacilityPill } from "./MarketLevelFacilityPill";

type MarketLevelModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  marketId: string;
  initialValues?: MarketLevelRequest;
};

export function MarketLevelModal({
  open,
  onOpenChange,
  marketId,
  initialValues,
}: MarketLevelModalProps) {
  const accessTypes: Option<MarketLevelRequest["accessType"]>[] = [
    { value: "PUBLIC", label: "Public" },
    { value: "STAFF_ONLY", label: "Staff Only" },
    { value: "MEMBERS_ONLY", label: "Members Only" },
    { value: "VIP", label: "VIP" },
    { value: "RESTRICTED", label: "Restricted" },
  ];
  const form = useAppForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      description: initialValues?.description ?? "",
      uniqueCode: initialValues?.uniqueCode ?? "",
      levelNumber: initialValues?.levelNumber.toString() ?? "0",
      emergencyExits: initialValues?.emergencyExits.toString() ?? "0",
      accessType: (initialValues?.accessType ??
        "") as MarketLevelRequest["accessType"],
      hasElevator: initialValues?.hasElevator ?? false,
      hasEscalator: initialValues?.hasEscalator ?? false,
      hasRestrooms: initialValues?.hasRestrooms ?? false,
      hasParking: initialValues?.hasParking ?? false,
      wheelchairAccess: initialValues?.wheelchairAccess ?? false,
    },
    validators: {
      onChange: z.object({
        name: z.string().min(1, "Please enter a valid name."),
        description: z.string().min(1, "Please enter a valid description."),
        uniqueCode: z.string().min(1, "Please enter a valid unique code."),
        accessType: z.enum(
          MarketLevelAccessType,
          "Please select a valid type.",
        ),
        levelNumber: z.string().min(1, "Please enter a valid level number."),
        emergencyExits: z
          .string()
          .min(1, "Please enter a valid number of emergency exists."),
        hasElevator: z.boolean(),
        hasEscalator: z.boolean(),
        hasRestrooms: z.boolean(),
        hasParking: z.boolean(),
        wheelchairAccess: z.boolean(),
      }),
    },
    onSubmit: async ({ value }) => {
      const body: MarketLevelRequest = {
        ...value,
        marketId: marketId,
        levelNumber: parseInt(value.levelNumber),
        emergencyExits: parseInt(value.emergencyExits),
      };
      if (initialValues?.id) {
        await updateMarketLevel({ id: initialValues.id, ...body });
      } else {
        await createMarketLevel(body);
      }
    },
  });

  const queryClient = useQueryClient();
  const { mutateAsync: createMarketLevel } = useMutation({
    ...MarketMutation.createLevel,
    onSuccess: () => {
      onOpenChange(false);
      refreshMarketLevel();
      form.reset();
    },
  });
  const { mutateAsync: updateMarketLevel } = useMutation({
    ...MarketMutation.updateLevel,
    onSuccess: () => {
      onOpenChange(false);
      refreshMarketLevel();
      form.reset();
    },
  });

  function refreshMarketLevel() {
    queryClient.invalidateQueries(MarketQuery.levels);
    console.log("refreshMarketLevel called", MarketQuery.levelList(marketId));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Edit Market Level" : "Create Market Level"}
          </DialogTitle>
          <DialogDescription>Enter the levels details below.</DialogDescription>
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
                placeholder="Enter the level name"
              />
            )}
          </form.AppField>

          <form.AppField name="description">
            {(field) => (
              <field.TextareaField
                label="Description"
                placeholder="Enter the level description"
              />
            )}
          </form.AppField>

          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="uniqueCode">
              {(field) => (
                <field.InputField
                  label="Unique Code"
                  placeholder="e.g. LEVEL-1"
                />
              )}
            </form.AppField>

            <form.AppField name="levelNumber">
              {(field) => (
                <field.InputField
                  label="Level Number"
                  placeholder="Enter the level number"
                  regex={UNSIGNED_INTEGER}
                />
              )}
            </form.AppField>

            <form.AppField name="accessType">
              {(field) => (
                <field.SelectField
                  label="Access Type"
                  placeholder="Select"
                  options={accessTypes}
                />
              )}
            </form.AppField>

            <form.AppField name="emergencyExits">
              {(field) => (
                <field.InputField
                  label="Emergency Exits"
                  placeholder="Enter the number of emergency exits"
                  regex={UNSIGNED_INTEGER}
                />
              )}
            </form.AppField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="hasElevator">
              {(field) => (
                <field.CheckboxField>
                  <MarketLevelFacilityPill facility="elevator" />
                </field.CheckboxField>
              )}
            </form.AppField>

            <form.AppField name="hasEscalator">
              {(field) => (
                <field.CheckboxField>
                  <MarketLevelFacilityPill facility="escalator" />
                </field.CheckboxField>
              )}
            </form.AppField>

            <form.AppField name="hasParking">
              {(field) => (
                <field.CheckboxField>
                  <MarketLevelFacilityPill facility="escalator" />
                </field.CheckboxField>
              )}
            </form.AppField>

            <form.AppField name="hasRestrooms">
              {(field) => (
                <field.CheckboxField>
                  <MarketLevelFacilityPill facility="restroom" />
                </field.CheckboxField>
              )}
            </form.AppField>

            <form.AppField name="wheelchairAccess">
              {(field) => (
                <field.CheckboxField>
                  <MarketLevelFacilityPill facility="wheelchair" />
                </field.CheckboxField>
              )}
            </form.AppField>
          </div>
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
