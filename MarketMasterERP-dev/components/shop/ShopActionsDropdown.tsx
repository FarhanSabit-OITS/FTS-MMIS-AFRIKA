import { Shop } from "@/types/shop/dto";
import { Ellipsis, Info, SquarePen, Trash } from "lucide-react";
import { useQueryState } from "nuqs";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { useState } from "react";
import { ShopModal } from "./ShopModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShopMutation } from "@/gateway/shop/shop.mutation";
import { ShopQuery } from "@/gateway/shop/shop.query";

export function ShopActionsDropdown({ shop }: { shop: Shop }) {
  const queryClient = useQueryClient();
  const [_, setActiveShopId] = useQueryState("shopId");
  const [shopModalOpen, setShopModalOpen] = useState(false);
  const [deleteShopOpen, setDeleteShopOpen] = useState(false);
  const { mutate: deleteShop, isPending } = useMutation({
    ...ShopMutation.delete,
    onSuccess: () => {
      setDeleteShopOpen(false);
      queryClient.invalidateQueries(ShopQuery.all);
    },
  });

  return (
    <>
      <ShopModal
        open={shopModalOpen}
        onOpenChange={setShopModalOpen}
        initialValues={shop}
      />
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button size="icon" variant="ghost" aria-label="More Actions">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setActiveShopId(shop.id)}>
            <Info /> Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setShopModalOpen(true)}>
            <SquarePen /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive"
            onClick={() => setDeleteShopOpen(true)}
          >
            <Trash /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteShopOpen} onOpenChange={setDeleteShopOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete {shop.shopName}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete the shop and the associated data. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteShop(shop.id)}
              loading={isPending}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
