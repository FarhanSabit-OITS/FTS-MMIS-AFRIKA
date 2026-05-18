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
import { CURRENCY, UNSIGNED_INTEGER } from "@/lib/regex";
import { Button } from "../ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MarketQuery } from "@/gateway/market/market.query";
import { ShopRequest } from "@/types/shop/request";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { useState } from "react";
import { ArrowRight, DollarSign } from "lucide-react";
import { useStore } from "@tanstack/react-form";
import { ShopMutation } from "@/gateway/shop/shop.mutation";
import { ShopQuery } from "@/gateway/shop/shop.query";
import { Option } from "@/types/ui";
import { ShopType } from "@/types/shop/dto";
import { titleCase } from "@/lib/utils";
import { AuthQuery } from "@/gateway/auth/auth.query";

type ShopModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: ShopRequest;
};

export function ShopModal({
  open,
  onOpenChange,
  initialValues,
}: ShopModalProps) {
  const shopTypeOptions: Option<ShopRequest["shopType"]>[] = ShopType.map(
    (type) => ({ value: type, label: titleCase(type) }),
  );
  const { mutateAsync: createShop } = useMutation({
    ...ShopMutation.create,
    onSuccess: () => {
      onOpenChange(false);
      refreshShop();
    },
  });
  const { mutateAsync: updateShop } = useMutation({
    ...ShopMutation.update,
    onSuccess: () => {
      onOpenChange(false);
      refreshShop();
    },
  });
  const form = useAppForm({
    defaultValues: {
      /* Step 01 -- General */
      shopName: initialValues?.shopName ?? "",
      locationDescription: initialValues?.locationDescription ?? "",
      shopNumber: initialValues?.shopNumber ?? "",
      shopType: initialValues?.shopType ?? ShopType[0],
      marketId: initialValues?.marketId ?? "",
      levelId: initialValues?.levelId ?? "",
      hasElectricity: initialValues?.hasElectricity ?? false,
      hasWaterSupply: initialValues?.hasWaterSupply ?? false,
      hasStorage: initialValues?.hasStorage ?? false,
      hasAirConditioning: initialValues?.hasAirConditioning ?? false,
      hasDisplayWindow: initialValues?.hasDisplayWindow ?? false,
      hasSecurityShutter: initialValues?.hasSecurityShutter ?? false,
      internetConnection: initialValues?.internetConnection ?? false,

      /* Step 02 -- Rent */
      contractStartDate: initialValues?.contractStartDate ?? undefined,
      contractEndDate: initialValues?.contractEndDate ?? undefined,
      monthlyRent: initialValues?.monthlyRent?.toString() ?? "",
      securityDeposit: initialValues?.securityDeposit?.toString() ?? "",
      maintenanceFee: initialValues?.maintenanceFee?.toString() ?? "",
      paymentDay: initialValues?.paymentDay.toString() ?? "1",
      gracePeriodDays: initialValues?.gracePeriodDays.toString() ?? "3",
    },
    validators: {
      /* Step 01 -- General */
      onChange: z.object({
        shopName: z.string().min(1, "Please enter a valid name."),
        locationDescription: z
          .string()
          .min(1, "Please enter a valid description."),
        shopType: z.enum(ShopType, "Please enter a valid shop type."),
        shopNumber: z.string().min(1, "Please enter a valid shop number."),
        marketId: z.string().min(1, "Please select a valid market."),
        levelId: z.string().min(1, "Please select a valid level."),
        hasElectricity: z.boolean(),
        hasWaterSupply: z.boolean(),
        hasStorage: z.boolean(),
        hasAirConditioning: z.boolean(),
        hasDisplayWindow: z.boolean(),
        hasSecurityShutter: z.boolean(),
        internetConnection: z.boolean(),

        /* Step 02 -- Rent */
        contractStartDate: z
          .string()
          .min(1, "Please enter a valid contract start date."),
        contractEndDate: z
          .string()
          .min(1, "Please enter a valid contract end date."),
        monthlyRent: z.string().min(1, "Please enter a valid monthly rent."),
        securityDeposit: z
          .string()
          .min(1, "Please enter a valid security deposit."),
        maintenanceFee: z
          .string()
          .min(1, "Please enter a valid maintenance fee."),
        paymentDay: z.string().min(1, "Please enter a valid payment day."),
        gracePeriodDays: z
          .string()
          .min(1, "Please enter a valid grace period."),
      }),
    },
    onSubmit: async ({ value }) => {
      const body: ShopRequest = {
        ...value,
        paymentDay: parseInt(value.paymentDay.toString()),
        gracePeriodDays: parseInt(value.gracePeriodDays.toString()),
        contractStartDate:
          new Date(value.contractStartDate!).toISOString() || "",
        contractEndDate: new Date(value.contractEndDate!).toISOString() || "",
        monthlyRent: parseInt(value.monthlyRent.toString()),
        securityDeposit: parseInt(value.securityDeposit.toString()),
        maintenanceFee: parseInt(value.maintenanceFee.toString()),
      };
      if (initialValues?.id) {
        await updateShop({ id: initialValues.id, ...body });
      } else {
        await createShop(body);
      }
    },
  });
  const [tab, setTab] = useState<"general" | "rent">("general");
  const selectedMarketId = useStore(
    form.store,
    (state) => state.values.marketId,
  );

  const queryClient = useQueryClient();
  const { data: user } = useQuery(AuthQuery.me());
  const { data: markets = [] } = useQuery({
    ...MarketQuery.nameList(),
    select: (res) => {
      const marketId = user?.marketId;
      if (marketId) {
        return res.data.data.filter((market) => market.id === marketId);
      }
      return res.data.data;
    },
  });
  const { data: levels = [] } = useQuery(
    MarketQuery.levelList(selectedMarketId),
  );

  const marketOptions = markets.map((market) => ({
    value: market.id,
    label: market.name,
  }));
  const levelOptions = levels.map((level) => ({
    value: level.id,
    label: level.name,
  }));

  function refreshShop() {
    queryClient.invalidateQueries(ShopQuery.all);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>
            {initialValues ? "Edit Shop" : "Create Shop"}
          </DialogTitle>
          <DialogDescription>Enter the shop details below.</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-3"
        >
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="w-full">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="rent">Rent</TabsTrigger>
            </TabsList>
            <TabsContent value="general">
              <div className="space-y-3">
                <form.AppField name="shopName">
                  {(field) => (
                    <field.InputField
                      label="Name"
                      placeholder="Enter the shop name"
                    />
                  )}
                </form.AppField>

                <form.AppField name="locationDescription">
                  {(field) => (
                    <field.TextareaField
                      label="Description"
                      placeholder="Enter the shop description"
                    />
                  )}
                </form.AppField>

                <div className="grid grid-cols-2 gap-3">
                  <form.AppField name="shopNumber">
                    {(field) => (
                      <field.InputField
                        label="Shop Number"
                        placeholder="Enter the shop number"
                      />
                    )}
                  </form.AppField>

                  <form.AppField name="shopType">
                    {(field) => (
                      <field.SelectField
                        label="Type"
                        placeholder="Select the type"
                        options={shopTypeOptions}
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

                  <form.AppField name="levelId">
                    {(field) => (
                      <field.SelectField
                        label="Level"
                        placeholder="Select the level"
                        options={levelOptions}
                      />
                    )}
                  </form.AppField>
                </div>

                <div className="grid gap-3 grid-cols-2">
                  <form.AppField name="hasElectricity">
                    {(field) => (
                      <field.CheckboxField>Electrcity</field.CheckboxField>
                    )}
                  </form.AppField>

                  <form.AppField name="hasWaterSupply">
                    {(field) => (
                      <field.CheckboxField>Water</field.CheckboxField>
                    )}
                  </form.AppField>

                  <form.AppField name="hasAirConditioning">
                    {(field) => (
                      <field.CheckboxField>
                        Air Conditioning
                      </field.CheckboxField>
                    )}
                  </form.AppField>

                  <form.AppField name="hasDisplayWindow">
                    {(field) => (
                      <field.CheckboxField>Display Window</field.CheckboxField>
                    )}
                  </form.AppField>

                  <form.AppField name="hasStorage">
                    {(field) => (
                      <field.CheckboxField>Storage</field.CheckboxField>
                    )}
                  </form.AppField>

                  <form.AppField name="hasSecurityShutter">
                    {(field) => (
                      <field.CheckboxField>
                        Security Shutter
                      </field.CheckboxField>
                    )}
                  </form.AppField>

                  <form.AppField name="internetConnection">
                    {(field) => (
                      <field.CheckboxField>
                        Internet Connection
                      </field.CheckboxField>
                    )}
                  </form.AppField>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="rent">
              <div className="space-y-3">
                <form.AppField name="monthlyRent">
                  {(field) => (
                    <field.InputField
                      prefixIcon={DollarSign}
                      label="Monthly Rent"
                      regex={CURRENCY}
                    />
                  )}
                </form.AppField>

                <div className="grid md:grid-cols-2 gap-3">
                  <form.AppField name="contractStartDate">
                    {(field) => (
                      <field.DateField
                        label="Contract Start Date"
                        placeholder="Select a date"
                      />
                    )}
                  </form.AppField>

                  <form.AppField name="contractEndDate">
                    {(field) => (
                      <field.DateField
                        label="Contract End Date"
                        placeholder="Select a date"
                      />
                    )}
                  </form.AppField>

                  <form.AppField name="securityDeposit">
                    {(field) => (
                      <field.InputField
                        prefixIcon={DollarSign}
                        label="Security Deposit"
                        regex={CURRENCY}
                      />
                    )}
                  </form.AppField>

                  <form.AppField name="maintenanceFee">
                    {(field) => (
                      <field.InputField
                        prefixIcon={DollarSign}
                        label="Maintenance Fee"
                        regex={CURRENCY}
                      />
                    )}
                  </form.AppField>

                  <form.AppField name="paymentDay">
                    {(field) => (
                      <field.InputField
                        label="Payment Day"
                        regex={UNSIGNED_INTEGER}
                      />
                    )}
                  </form.AppField>

                  <form.AppField name="gracePeriodDays">
                    {(field) => (
                      <field.InputField
                        label="Grace Period"
                        regex={UNSIGNED_INTEGER}
                      />
                    )}
                  </form.AppField>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <DialogClose>
              <Button variant="outline" onClick={() => form.reset()}>
                Cancel
              </Button>
            </DialogClose>
            {tab === "general" ? (
              <Button onClick={() => setTab("rent")}>
                Next <ArrowRight />{" "}
              </Button>
            ) : (
              <form.AppForm>
                <form.SubmitButton>
                  {initialValues ? "Update" : "Create"}
                </form.SubmitButton>
              </form.AppForm>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
