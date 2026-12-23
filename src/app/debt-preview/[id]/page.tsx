
import { notFound } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileText,
  Landmark,
  Receipt,
  Wallet,
} from "lucide-react";

import { db } from "@/lib/db";
import { money, dateOnly } from "@/lib/utils";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

const paymentMethodLabels = {
  CASH: "Cash",
  ABA: "ABA Bank",
  OTHER: "Other",
};

export default async function DebtPreviewPage({
  params,
}: PageProps) {
  const { id } = await params;

  const debt = await db.debt.findUnique({
    where: { id },
    include: {
      creditor: true,
      repayments: {
        orderBy: {
          paymentDate: "desc",
        },
      },
    },
  });

  if (!debt) {
    notFound();
  }

  const paidAmount = debt.repayments.reduce(
    (total, repayment) =>
      total + Number(repayment.amount),
    0
  );

  const totalAmount = Number(debt.totalAmount);

  const remainingAmount = Math.max(
    totalAmount - paidAmount,
    0
  );

  const progress =
    totalAmount > 0
      ? Math.min((paidAmount / totalAmount) * 100, 100)
      : 0;

  const isPaid = remainingAmount <= 0;

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-primary/10 p-2">
                <FileText className="h-5 w-5 text-primary" />
              </div>

              <span className="text-sm font-semibold">
                Debt Management
              </span>

              <Badge variant="outline">
                Public Preview
              </Badge>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              Debt Statement
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Debt information and complete repayment history.
            </p>
          </div>

          <Badge
            variant={isPaid ? "default" : "secondary"}
            className="w-fit px-3 py-1"
          >
            {isPaid ? "Fully Paid" : "Outstanding"}
          </Badge>
        </div>

        {/* Repayment Progress */}
        <Card>
          <CardHeader>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <CardTitle>Repayment Progress</CardTitle>
                <CardDescription>
                  Overall repayment completion.
                </CardDescription>
              </div>

              <Badge variant={isPaid ? "default" : "outline"}>
                {progress.toFixed(1)}% Completed
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Paid</p>
                <p className="mt-1 font-semibold text-emerald-600">
                  {money(paidAmount, debt.currency)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-muted-foreground">Total Debt</p>
                <p className="mt-1 font-semibold">
                  {money(totalAmount, debt.currency)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* All Repayments */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Repayment History</CardTitle>
            <CardDescription>
              Complete history of all repayments recorded for this debt.
            </CardDescription>
          </CardHeader>

          {debt.repayments.length === 0 ? (
            <CardContent className="flex flex-col items-center py-14 text-center">
              <Receipt className="h-10 w-10 text-muted-foreground" />

              <h3 className="mt-4 font-semibold">
                No repayments yet
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                No payment records are available.
              </p>
            </CardContent>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {/* <TableHead className="min-w-[160px]">
                        Repayment Number
                      </TableHead> */}
                      <TableHead className="min-w-[130px]">
                        Payment Date
                      </TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead className="text-right">
                        Amount
                      </TableHead>
                      <TableHead className="text-right">
                        Receipt
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {debt.repayments.map((repayment) => (
                      <TableRow key={repayment.id}>
                        {/* <TableCell className="font-medium">
                          {repayment.repaymentNumber}
                        </TableCell> */}

                        <TableCell className="whitespace-nowrap text-sm">
                          {dateOnly(repayment.paymentDate)}
                        </TableCell>

                        <TableCell>
                          <Badge variant="outline">
                            {paymentMethodLabels[repayment.paymentMethod]}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-sm text-muted-foreground">
                          {repayment.referenceNumber || "N/A"}
                        </TableCell>

                        <TableCell className="text-right font-semibold tabular-nums">
                          {money(repayment.amount, debt.currency)}
                        </TableCell>

                        <TableCell className="text-right">
                          {repayment.receiptImage ? (
                            <a
                              href={repayment.receiptImage}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-sm text-primary hover:underline"
                            >
                              <Receipt className="mr-1 h-4 w-4" />
                              View
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              No receipt
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col justify-between gap-2 border-t bg-muted/30 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-muted-foreground">
                  Total: {debt.repayments.length} repayment record(s)
                </p>

                <p className="text-sm font-semibold">
                  Total Paid: {money(paidAmount, debt.currency)}
                </p>
              </div>
            </>
          )}
        </Card>

        {/* Footer */}
        <div className="border-t py-5 text-center">
          <p className="text-xs text-muted-foreground">
            Public Debt Statement · Debt Management System
          </p>
        </div>

      </div>
    </div>
  );
}
