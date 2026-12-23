
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  FileText,
  HandCoins,
  Landmark,
  UserRound,
  Wallet,
} from "lucide-react";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { money, dateOnly } from "@/lib/utils";
import { createRepayment } from "@/lib/actions";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type PageProps = {
  searchParams: Promise<{
    debtId?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function NewRepaymentPage({
  searchParams,
}: PageProps) {
  await requireUser();

  const { debtId } = await searchParams;

  if (!debtId) {
    redirect("/debt");
  }

  const debt = await db.debt.findUnique({
    where: { id: debtId },
    include: {
      creditor: true,
      repayments: true,
    },
  });

  if (!debt) notFound();

  const paidAmount = debt.repayments.reduce(
    (total, repayment) => total + Number(repayment.amount),
    0
  );

  const remainingAmount = Math.max(
    0,
    Number(debt.totalAmount) - paidAmount
  );

  const currency = debt.currency;

  if (remainingAmount <= 0) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Button variant="ghost" asChild>
          <Link href={`/debt/${debt.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Debt
          </Link>
        </Button>

        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-full bg-green-100 p-4 text-green-700">
              <HandCoins className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-semibold">Debt Fully Paid</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              This debt has already been fully repaid. No additional repayment is required.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Button variant="ghost" size="sm" asChild className="-ml-3 mb-2">
            <Link href={`/debt/${debt.id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Debt Details
            </Link>
          </Button>

          <h1 className="text-2xl font-bold tracking-tight">
            Record Repayment
          </h1>
          <p className="text-sm text-muted-foreground">
            Record a payment against {debt.debtNumber}.
          </p>
        </div>
      </div>

      {/* Debt Summary */}
      {/* <Card>
        <CardHeader>
          <CardTitle className="text-base">Debt Information</CardTitle>
          <CardDescription>
            Review the debt before recording a repayment.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2.5">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Debt Number</p>
                <p className="font-semibold">{debt.debtNumber}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2.5">
                <UserRound className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Borrower</p>
                <p className="font-semibold">{debt.borrowerName}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2.5">
                <Landmark className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Creditor</p>
                <p className="font-semibold">{debt.creditor.fullName}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2.5">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Borrowed Date</p>
                <p className="font-semibold">{dateOnly(debt.borrowedDate)}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Total Debt</p>
              <p className="mt-1 text-lg font-bold">
                {money(debt.totalAmount, currency)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Total Repaid</p>
              <p className="mt-1 text-lg font-bold text-green-600">
                {money(paidAmount, currency)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Remaining Balance</p>
              <p className="mt-1 text-lg font-bold text-orange-600">
                {money(remainingAmount, currency)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card> */}

      {/* Repayment Form */}
      <Card>
        <CardHeader>
          <CardTitle>Repayment Details</CardTitle>
          <CardDescription>
            Enter the payment information below.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form action={createRepayment} className="space-y-5">
            <input type="hidden" name="debtId" value={debt.id} />

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amount">Repayment Amount *</Label>
                <div className="relative">
                  <Wallet className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={remainingAmount.toFixed(2)}
                    placeholder="0.00"
                    className="pl-10"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Maximum amount: {money(remainingAmount, currency)}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentDate">Payment Date *</Label>
                <Input
                  id="paymentDate"
                  name="paymentDate"
                  type="datetime-local"
                  defaultValue={new Date(
                    Date.now() - new Date().getTimezoneOffset() * 60000
                  ).toISOString().slice(0, 16)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method *</Label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  defaultValue="CASH"
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="CASH">Cash</option>
                  <option value="ABA">ABA Bank</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="referenceNumber">
                  Reference Number
                </Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="referenceNumber"
                    name="referenceNumber"
                    placeholder="Transaction reference"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="receiptImage">Receipt Image</Label>
                <Input
                  id="receiptImage"
                  name="receiptImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                />
                <p className="text-xs text-muted-foreground">
                  Upload a receipt image. JPG, PNG, or WEBP. Maximum size: 15 MB.
                </p>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  placeholder="Additional payment information..."
                  rows={4}
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
              <Button variant="outline" type="button" asChild>
                <Link href={`/debt/${debt.id}`}>Cancel</Link>
              </Button>

              <Button type="submit">
                <HandCoins className="mr-2 h-4 w-4" />
                Save Repayment
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
