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
import { MarketLevel } from "@/types/market/dto";
import { MarketLevelModal } from "./MarketLevelModal";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MarketMutation } from "@/gateway/market/market.mutation";
import { MarketQuery } from "@/gateway/market/market.query";

export function MarketLevelActionDropdown({ level }: { level: MarketLevel }) {
  const queryClient = useQueryClient();
  const [levelModalOpen, setLevelModalOpen] = useState(false);
  const [deleteLevelOpen, setLevelDeleteOpen] = useState(false);
  const { mutate: deleteMarketLevel, isPending } = useMutation({
    ...MarketMutation.deleteLevel,
    onSuccess: () => {
      setLevelDeleteOpen(false);
      queryClient.invalidateQueries(MarketQuery.levels);
    },
  });

  return (
    <>
      <MarketLevelModal
        open={levelModalOpen}
        onOpenChange={setLevelModalOpen}
        initialValues={level}
        marketId={level.marketId}
      />
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button size="icon" variant="ghost" aria-label="More Actions">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setLevelModalOpen(true)}>
            <SquarePen /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive"
            onClick={() => setLevelDeleteOpen(true)}
          >
            <Trash /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteLevelOpen} onOpenChange={setLevelDeleteOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete {level.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete the level and the associated data. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteMarketLevel(level.id)}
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
