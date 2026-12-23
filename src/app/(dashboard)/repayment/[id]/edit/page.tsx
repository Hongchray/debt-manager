
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  FileText,
  HandCoins,
  Wallet,
  Receipt,
} from "lucide-react";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { money, dateOnly } from "@/lib/utils";
import { updateRepayment } from "@/lib/actions";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const dynamic = "force-dynamic";

function formatDateTimeLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export default async function EditRepaymentPage({
  params,
}: PageProps) {
  await requireUser();

  const { id } = await params;

  const repayment = await db.repayment.findUnique({
    where: {
      id,
    },
    include: {
      debt: {
        include: {
          creditor: true,
          repayments: true,
        },
      },
    },
  });

  if (!repayment) {
    notFound();
  }

  const debt = repayment.debt;

  const paidAmount = debt.repayments.reduce(
    (total, item) => total + Number(item.amount),
    0
  );

  // Exclude current repayment to calculate the editable maximum
  const otherPaidAmount =
    paidAmount - Number(repayment.amount);

  const remainingAmount = Math.max(
    Number(debt.totalAmount) - otherPaidAmount,
    0
  );

  const currency = debt.currency;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">

      {/* Header */}
      <div className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="-ml-3"
        >
          <Link href={`/debt/${debt.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Debt Details
          </Link>
        </Button>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Edit Repayment
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Update repayment information for {debt.debtNumber}.
          </p>
        </div>
      </div>

      {/* Repayment Summary */}
      <Card>
        <CardContent className="grid gap-4 p-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">
              Total Debt
            </p>
            <p className="mt-1 text-lg font-bold">
              {money(debt.totalAmount, currency)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Other Payments
            </p>
            <p className="mt-1 text-lg font-bold text-emerald-600">
              {money(otherPaidAmount, currency)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Maximum Editable Amount
            </p>
            <p className="mt-1 text-lg font-bold text-orange-600">
              {money(remainingAmount, currency)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      <Card>
        <CardHeader>
          <CardTitle>Repayment Details</CardTitle>
          <CardDescription>
            Update the payment information below.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            action={updateRepayment}
            className="space-y-5"
          >
            <input
              type="hidden"
              name="repaymentId"
              value={repayment.id}
            />

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Amount */}
              <div className="space-y-2">
                <Label htmlFor="amount">
                  Repayment Amount *
                </Label>

                <div className="relative">
                  <Wallet className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={remainingAmount.toFixed(2)}
                    defaultValue={Number(repayment.amount).toFixed(2)}
                    className="pl-10"
                    required
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  Maximum amount: {money(remainingAmount, currency)}
                </p>
              </div>

              {/* Payment Date */}
              <div className="space-y-2">
                <Label htmlFor="paymentDate">
                  Payment Date *
                </Label>

                <Input
                  id="paymentDate"
                  name="paymentDate"
                  type="datetime-local"
                  defaultValue={formatDateTimeLocal(
                    repayment.paymentDate
                  )}
                  required
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">
                  Payment Method *
                </Label>

                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  defaultValue={repayment.paymentMethod}
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="CASH">Cash</option>
                  <option value="ABA">ABA Bank</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              {/* Reference */}
              <div className="space-y-2">
                <Label htmlFor="referenceNumber">
                  Reference Number
                </Label>

                <div className="relative">
                  <CreditCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="referenceNumber"
                    name="referenceNumber"
                    defaultValue={
                      repayment.referenceNumber ?? ""
                    }
                    placeholder="Transaction reference"
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Receipt */}
              <div className="space-y-3 sm:col-span-2">
                <Label htmlFor="receiptImage">
                  Receipt Image
                </Label>

                {repayment.receiptImage && (
                  <div className="flex items-center gap-3 rounded-lg border p-3">
                    <div className="rounded-md bg-muted p-2">
                      <Receipt className="h-5 w-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        Current Receipt
                      </p>

                      <a
                        href={repayment.receiptImage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline"
                      >
                        View receipt
                      </a>
                    </div>
                  </div>
                )}

                <Input
                  id="receiptImage"
                  name="receiptImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                />

                <p className="text-xs text-muted-foreground">
                  Upload a new image to replace the existing receipt.
                  Leave empty to keep the current receipt.
                  JPG, PNG, WEBP. Maximum 15 MB.
                </p>
              </div>

              {/* Notes */}
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">
                  Notes
                </Label>

                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={repayment.notes ?? ""}
                  placeholder="Additional payment information..."
                  rows={4}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                type="button"
                asChild
              >
                <Link href={`/debt/${debt.id}`}>
                  Cancel
                </Link>
              </Button>

              <Button type="submit">
                <HandCoins className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
