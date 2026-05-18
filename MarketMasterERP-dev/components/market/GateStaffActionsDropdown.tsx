import { Ellipsis, SquarePen, Trash } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { useState } from "react";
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
import { GateStaffModal } from "./GateStaffModal";
import { GateStaff } from "@/types/market/dto";
import { MarketQuery } from "@/gateway/market/market.query";
import { MarketMutation } from "@/gateway/market/market.mutation";

export function GateStaffActionsDropdown({
  gateStaff,
}: {
  gateStaff: GateStaff;
}) {
  const queryClient = useQueryClient();
  const [gateStaffModalOpen, setGateStaffModalOpen] = useState(false);
  const [deleteGateStaffOpen, setDeleteGateStaffOpen] = useState(false);
  const { mutate: deleteGateStaff, isPending } = useMutation({
    ...MarketMutation.deleteGateStaff,
    onSuccess: () => {
      setDeleteGateStaffOpen(false);
      queryClient.invalidateQueries(MarketQuery.gateStaff);
    },
  });

  return (
    <>
      <GateStaffModal
        open={gateStaffModalOpen}
        onOpenChange={setGateStaffModalOpen}
        initialValues={gateStaff}
      />
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button size="icon" variant="ghost" aria-label="More Actions">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setGateStaffModalOpen(true)}>
            <SquarePen /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive"
            onClick={() => setDeleteGateStaffOpen(true)}
          >
            <Trash /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={deleteGateStaffOpen}
        onOpenChange={setDeleteGateStaffOpen}
      >
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete {gateStaff.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete this gate staff. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteGateStaff(gateStaff.id)}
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
