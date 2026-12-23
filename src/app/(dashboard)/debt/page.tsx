
import Link from "next/link";
import { db } from "@/lib/db";
import { money, dateOnly } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Eye,
  Pencil,
  Trash2,
  Wallet,
  CalendarDays,
} from "lucide-react";
import { requireUser } from "@/lib/auth";


export const dynamic = "force-dynamic";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-blue-50 text-blue-700",
    PAID: "bg-emerald-50 text-emerald-700",
    OVERDUE: "bg-red-50 text-red-700",
    CANCELLED: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

export default async function DebtsPage() {
  await requireUser();

  const debts = await db.debt.findMany({
    include: {
      creditor: true,
      _count: {
        select: {
          repayments: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Debt Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your debts and track your outstanding balances.
          </p>
        </div>

        {/* <Button asChild>
          <Link href="/debt/new">
            <Plus className="mr-2 h-4 w-4" />
            Create Debt
          </Link>
        </Button> */}
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total debt records</p>
              <p className="mt-2 text-2xl font-bold">{debts.length}</p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Total original debt
              </p>
              <p className="mt-2 text-2xl font-bold">
                {money(
                  debts.reduce(
                    (total, debt) => total + Number(debt.totalAmount),
                    0
                  ),
                  "USD"
                )}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Debt Table */}
      <Card className="overflow-hidden rounded-xl shadow-sm">
        <div className="border-b px-5 py-4">
          <h2 className="font-semibold">All debts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A list of all your registered debt records.
          </p>
        </div>

        {debts.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="rounded-full bg-slate-100 p-4">
              <Wallet className="h-7 w-7 text-slate-500" />
            </div>

            <h3 className="mt-4 font-semibold">No debt records found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Start by creating your first debt record.
            </p>

            <Button asChild className="mt-5">
              <Link href="/debt/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Debt
              </Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="min-w-[150px]">Debt Number</TableHead>
                  <TableHead className="min-w-[160px]">Borrower</TableHead>
                  <TableHead className="text-right">Principal</TableHead>
                  <TableHead className="text-right">Interest</TableHead>
                  <TableHead className="text-right">Total Amount</TableHead>
                  <TableHead>Borrowed Date</TableHead>
                  <TableHead>Due Date</TableHead> 
                  <TableHead className="text-center">Repayments</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {debts.map((debt) => (
                  <TableRow key={debt.id}>

                    <TableCell>
                      <span className="font-medium">
                        {debt.debtNumber}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {debt.borrowerName}
                      </span>
                    </TableCell>

                    <TableCell className="text-right tabular-nums">
                      {money(debt.principalAmount, debt.currency)}
                    </TableCell>

                    <TableCell className="text-right tabular-nums">
                      {money(debt.interestAmount, debt.currency)}
                    </TableCell>

                    <TableCell className="text-right font-semibold tabular-nums">
                      {money(debt.totalAmount, debt.currency)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-2 text-sm">
                        <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                        {dateOnly(debt.borrowedDate)}
                      </div>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm">
                      {debt.dueDate
                        ? dateOnly(debt.dueDate)
                        : "No due date"}
                    </TableCell>

                    <TableCell className="text-center tabular-nums">
                      {debt._count.repayments}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          title="View debt"
                        >
                          <Link href={`/debt/${debt.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {debts.length > 0 && (
          <div className="border-t px-5 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {debts.length} debt record{debts.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
