
"use client";

import { deleteRepayment } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";

export function DeleteRepaymentButton({
  repaymentId,
  debtId,
}: {
  repaymentId: string;
  debtId: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <Trash2 className="mr-1 h-3.5 w-3.5" />
          Delete
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete repayment?
          </AlertDialogTitle>

          <AlertDialogDescription>
            Are you sure you want to delete this repayment?
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>
            Cancel
          </AlertDialogCancel>

          <form action={deleteRepayment}>
            <input
              type="hidden"
              name="repaymentId"
              value={repaymentId}
            />
            <input
              type="hidden"
              name="debtId"
              value={debtId}
            />

            <Button
              type="submit"
              variant="destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Confirm Delete
            </Button>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
