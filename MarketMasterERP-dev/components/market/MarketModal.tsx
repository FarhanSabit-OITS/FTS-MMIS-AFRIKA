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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MarketQuery } from "@/gateway/market/market.query";
import { MarketRequest } from "@/types/market/request";
import { MarketStatus, MarketType, OperatingDays } from "@/types/market/dto";
import { titleCase } from "@/lib/utils";
import { MarketMutation } from "@/gateway/market/market.mutation";
import { Option } from "@/types/ui";

type MarketModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: MarketRequest;
};

export function MarketModal({
  open,
  onOpenChange,
  initialValues,
}: MarketModalProps) {
  const types: Option<MarketRequest["marketType"]>[] = [
    { value: "PERMANENT", label: "Permanent" },
    { value: "TEMPORARY", label: "Temporary" },
    { value: "MOBILE", label: "Mobile" },
  ];
  const statuses: Option<MarketRequest["status"]>[] = [
    { value: "ACTIVE", label: "Active" },
    { value: "INACTIVE", label: "Inactive" },
    { value: "UNDER_MAINTENANCE", label: "Under Maintenance" },
  ];

  const queryClient = useQueryClient();
  const { data: cities = [] } = useQuery(MarketQuery.cities());
  const { mutateAsync: createMarket } = useMutation({
    ...MarketMutation.create,
    onSuccess: () => {
      onOpenChange(false);
      refreshMarket();
    },
  });
  const { mutateAsync: updateMarket } = useMutation({
    ...MarketMutation.update,
    onSuccess: () => {
      onOpenChange(false);
      refreshMarket();
    },
  });

  const cityOptions = cities.map((city) => ({
    value: city.id,
    label: city.name,
  }));
  const operatingDaysOptions = Object.values(OperatingDays).map((day) => ({
    value: day,
    label: titleCase(day),
  }));

  const form = useAppForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      description: initialValues?.description ?? "",
      address: initialValues?.address ?? "",
      website: initialValues?.website ?? "",
      cityId: initialValues?.cityId ?? "",
      marketType: (initialValues?.marketType ??
        "") as MarketRequest["marketType"],
      status: (initialValues?.status ?? "") as MarketRequest["status"],
      totalSections: initialValues?.totalSections.toString() ?? "",
      totalLevels: initialValues?.totalLevels.toString() ?? "",
      openingTime: initialValues?.openingTime ?? "",
      closingTime: initialValues?.closingTime ?? "",
      operatingDays: initialValues?.operatingDays ?? [],
    },
    validators: {
      onChange: z.object({
        name: z.string().min(1, "Please enter a valid name."),
        description: z.string().min(1, "Please enter a valid description."),
        address: z.string().min(1, "Please enter a valid address."),
        website: z.string().min(1, "Please enter a valid website."),
        cityId: z.string().min(1, "Please select a valid city."),
        marketType: z.enum(MarketType, "Please select a valid type."),
        status: z.enum(MarketStatus, "Please select a valid status."),
        totalSections: z
          .string()
          .min(1, "Please enter a valid number of sections."),
        totalLevels: z
          .string()
          .min(1, "Please enter a valid number of levels."),
        openingTime: z.string().min(1, "Please enter a valid opening time."),
        closingTime: z.string().min(1, "Please enter a valid closing time."),
        operatingDays: z.array(
          z.enum(OperatingDays),
          "Please select valid operating days.",
        ),
      }),
    },
    onSubmit: async ({ value }) => {
      const body = {
        ...value,
        totalLevels: parseInt(value.totalLevels),
        totalSections: parseInt(value.totalSections),
      };
      if (initialValues?.id) {
        await updateMarket({ id: initialValues.id, ...body });
      } else {
        await createMarket(body);
      }
    },
  });

  function refreshMarket() {
    queryClient.invalidateQueries(MarketQuery.all);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Edit Market" : "Create Market"}
          </DialogTitle>
          <DialogDescription>Enter the market details below.</DialogDescription>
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
                placeholder="Enter the market name"
              />
            )}
          </form.AppField>

          <form.AppField name="description">
            {(field) => (
              <field.TextareaField
                label="Description"
                placeholder="Enter the market description"
              />
            )}
          </form.AppField>

          <form.AppField name="address">
            {(field) => (
              <field.TextareaField
                label="Address"
                placeholder="Enter the market address"
              />
            )}
          </form.AppField>

          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="website">
              {(field) => (
                <field.InputField
                  label="Website"
                  placeholder="Enter the website address"
                />
              )}
            </form.AppField>

            <form.AppField name="cityId">
              {(field) => (
                <field.SelectField
                  label="City"
                  placeholder="Select the city"
                  options={cityOptions}
                />
              )}
            </form.AppField>

            <form.AppField name="marketType">
              {(field) => (
                <field.SelectField
                  label="Type"
                  placeholder="Select the market type"
                  options={types}
                />
              )}
            </form.AppField>

            <form.AppField name="status">
              {(field) => (
                <field.SelectField
                  label="Status"
                  placeholder="Select the market status"
                  options={statuses}
                />
              )}
            </form.AppField>

            <form.AppField name="totalLevels">
              {(field) => (
                <field.InputField
                  label="Levels"
                  placeholder="Enter the number of levels"
                  regex={UNSIGNED_INTEGER}
                />
              )}
            </form.AppField>

            <form.AppField name="totalSections">
              {(field) => (
                <field.InputField
                  label="Sections"
                  placeholder="Enter the number of sections"
                  regex={UNSIGNED_INTEGER}
                />
              )}
            </form.AppField>

            <form.AppField name="openingTime">
              {(field) => (
                <field.InputField
                  type="time"
                  label="Opening Time"
                  placeholder="Select the opening time"
                />
              )}
            </form.AppField>

            <form.AppField name="closingTime">
              {(field) => (
                <field.InputField
                  type="time"
                  label="Closing Time"
                  placeholder="Select the closing time"
                />
              )}
            </form.AppField>
          </div>

          <form.AppField name="operatingDays">
            {(field) => (
              <field.SelectField
                label="Operating Days"
                options={operatingDaysOptions}
                multiple
              />
            )}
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
