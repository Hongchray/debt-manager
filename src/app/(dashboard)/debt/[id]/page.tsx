
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { money, dateOnly } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Landmark,
  Plus,
  Receipt,
  UserRound,
  Wallet,
  Pencil,
  Trash2,

} from "lucide-react";
import { deleteRepayment } from "@/lib/actions";
import { DeleteRepaymentButton } from "@/components/delete-repayment-button";
import { CopyDebtLinkButton } from "@/components/copy-debt-link-button";
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

const paymentMethodLabels = {
  CASH: "Cash",
  ABA: "ABA",
  OTHER: "Other",
};

function DetailItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-muted p-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 break-words text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

export default async function DebtDetailsPage({ params }: PageProps) {
  await requireUser();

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
    (total, repayment) => total + Number(repayment.amount),
    0
  );

  const totalAmount = Number(debt.totalAmount);
  const remainingAmount = Math.max(totalAmount - paidAmount, 0);

  const progress =
    totalAmount > 0
      ? Math.min((paidAmount / totalAmount) * 100, 100)
      : 0;

  const isPaid = remainingAmount <= 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">

      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Button variant="ghost" size="sm" asChild className="-ml-3">
            <Link href="/debt">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to debts
            </Link>
          </Button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                Debt Detail
              </h1>

              <Badge variant={isPaid ? "default" : "secondary"}>
                {isPaid ? "Fully Paid" : "Outstanding"}
              </Badge>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              View debt information and track repayment history.
            </p>
          </div>
        </div>

        <Button asChild>
          <Link href={`/repayment/new?debtId=${debt.id}`}>
            <Plus className="mr-2 h-4 w-4" />
            Add Repayment
          </Link>
        </Button>
      </div>

      {/* Debt number */}
      {/* <Card>
        <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <FileText className="h-6 w-6" />
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Debt Number</p>
              <h2 className="mt-1 text-lg font-semibold">
                {debt.debtNumber}
              </h2>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-muted-foreground">Created on</p>
            <p className="mt-1 text-sm font-medium">
              {dateOnly(debt.createdAt)}
            </p>
          </div>
        </CardContent>
      </Card> */}
      

      {/* Financial summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Principal Amount</p>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight">
              {money(debt.principalAmount, debt.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Original borrowed amount
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Interest Amount</p>
              <Landmark className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight">
              {money(debt.interestAmount, debt.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Total interest
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Repaid</p>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-600">
              {money(paidAmount, debt.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {debt.repayments.length} payment(s) recorded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Remaining Balance</p>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight">
              {money(remainingAmount, debt.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Amount still outstanding
            </p>
          </CardContent>
        </Card>

      </div>

      {/* Repayment progress */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base">Repayment Progress</CardTitle>
              <CardDescription>
                Your progress toward paying off this debt.
              </CardDescription>
            </div>

            <Badge variant={isPaid ? "default" : "outline"}>
              {progress.toFixed(1)}% completed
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

          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <div>
              <p className="text-muted-foreground">Paid</p>
              <p className="mt-1 font-semibold text-emerald-600">
                {money(paidAmount, debt.currency)}
              </p>
            </div>

            <div className="text-right">
              <p className="text-muted-foreground">Total debt</p>
              <p className="mt-1 font-semibold">
                {money(debt.totalAmount, debt.currency)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>


      {/* Repayment history */}
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base">Repayment History</CardTitle>
              <CardDescription>
                All payments recorded for this debt.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CopyDebtLinkButton debtId={debt.id} />

              <Button asChild>
                <Link href={`/repayment/new?debtId=${debt.id}`}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Repayment
                </Link>
              </Button>
            </div>
          </div>
        </CardHeader>

        {debt.repayments.length === 0 ? (
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="rounded-full bg-muted p-4">
              <Receipt className="h-7 w-7 text-muted-foreground" />
            </div>

            <h3 className="mt-4 font-semibold">No repayments yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Repayment records will appear here after you record your first payment.
            </p>

            <Button className="mt-5" asChild>
              <Link href={`/repayment/new?debtId=${debt.id}`}>
                <Plus className="mr-2 h-4 w-4" />
                Record First Repayment
              </Link>
            </Button>
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px]">
                    Repayment Number
                  </TableHead>
                  <TableHead className="min-w-[130px]">Payment Date</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {debt.repayments.map((repayment) => (
                  <TableRow key={repayment.id}>
                    <TableCell className="font-medium">
                      {repayment.repaymentNumber}
                    </TableCell>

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
                    <TableCell>
                              <div className="flex items-center justify-end gap-2">
                                {/* View receipt */}
                                {repayment.receiptImage ? (
                                  <Button variant="outline" size="sm" asChild>
                                    <a
                                      href={repayment.receiptImage}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <Receipt className="mr-1 h-3.5 w-3.5" />
                                      Receipt
                                    </a>
                                  </Button>
                                ) : (
                                  <span className="text-xs text-muted-foreground">
                                    No receipt
                                  </span>
                                )}

                                {/* Edit */}
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/repayment/${repayment.id}/edit`}>
                                    <Pencil className="mr-1 h-3.5 w-3.5" />
                                    Edit
                                  </Link>
                                </Button>

                                {/* Delete with confirmation */}
                                <DeleteRepaymentButton
                                  repaymentId={repayment.id}
                                  debtId={debt.id}
                                />
                              </div>
                            </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {debt.repayments.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t bg-muted/30 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-muted-foreground">
              Showing {debt.repayments.length} repayment record(s)
            </p>

            <p className="text-sm font-semibold">
              Total paid: {money(paidAmount, debt.currency)}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
