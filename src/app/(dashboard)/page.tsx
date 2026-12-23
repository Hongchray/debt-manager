
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getDashboard } from "@/lib/summary";
import { money, dateTime, dateOnly } from "@/lib/utils";
import {
  Wallet,
  TrendingUp,
  ReceiptText,
  CalendarDays,
  ArrowUpRight,
  Clock3,
} from "lucide-react";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const methods: Record<string, string> = {
  CASH: "Cash",
  ABA: "ABA",
  OTHER: "Other",
};

export default async function Dashboard() {
  await requireUser();
  const data = await getDashboard();

  if (!data) {
    return (
      <div className="mx-auto max-w-5xl">
        <Card className="flex flex-col items-center justify-center gap-3 rounded-2xl border-dashed py-16 text-center">
          <div className="rounded-full bg-slate-100 p-4">
            <Wallet className="h-7 w-7 text-slate-500" />
          </div>
          <h2 className="text-lg font-semibold">No debt record found</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Add your initial debt information in prisma/seed.ts, then run
            npm run db:seed.
          </p>
        </Card>
      </div>
    );
  }

  const { debt, recent, repaid, outstanding, progress, status } = data;
  const currency = debt.currency;
  const safeProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Personal finance
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {debt.debtNumber} · Borrowed from{" "}
            <span className="font-medium text-foreground">
              {debt.creditor.fullName}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Borrowed {dateOnly(debt.borrowedDate)}
          </span>
          
        </div>
      </header>

      {/* Main balance */}
      <Card className="relative overflow-hidden rounded-2xl border-0 bg-slate-950 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Wallet className="h-4 w-4" />
                Outstanding balance
              </div>
              <p className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                {money(outstanding, currency)}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/10 p-3">
              <TrendingUp className="h-6 w-6 text-blue-300" />
            </div>
          </div>

          <div className="mt-9">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-slate-300">Repayment progress</span>
              <span className="font-semibold text-white">
                {progress}% completed
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Repayment progress"
              aria-valuenow={safeProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 overflow-hidden rounded-full bg-white/15"
            >
              <div
                className="h-full rounded-full bg-blue-400 transition-all"
                style={{ width: `${safeProgress}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-400">
              <span>{money(repaid, currency)} repaid</span>
              <span>{money(debt.totalAmount, currency)} total debt</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ReceiptText className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Initial amount
            </span>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">Original debt</p>
          <p className="mt-1 text-2xl font-bold tracking-tight">
            {money(debt.totalAmount, currency)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Principal {money(debt.principalAmount, currency)}
            {" · "}
            Interest {money(debt.interestAmount, currency)}
          </p>
        </Card>

        <Card className="rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-emerald-600">
              Successfully paid
            </span>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">Total repaid</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-600">
            {money(repaid, currency)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {progress}% of your original debt
          </p>
        </Card>

        <Card className="rounded-2xl p-5 shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Wallet className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-orange-600">
              Remaining
            </span>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            Balance remaining
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight">
            {money(outstanding, currency)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {debt.dueDate
              ? `Due ${dateOnly(debt.dueDate)}`
              : "No due date set"}
          </p>
        </Card>
      </section>

      {/* Recent repayments */}
      <Card className="overflow-hidden rounded-2xl p-0 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold">Recent repayments</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your latest payment activities
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
            <Clock3 className="h-4 w-4" />
            Latest activity
          </div>
        </div>

        {recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="rounded-full bg-slate-100 p-4">
              <ReceiptText className="h-6 w-6 text-slate-500" />
            </div>
            <p className="mt-4 font-medium">No repayments yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your payment history will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-medium sm:px-6">Payment</th>
                  <th className="px-5 py-4 font-medium">Date and time</th>
                  <th className="px-5 py-4 font-medium">Method</th>
                  <th className="px-5 py-4 font-medium">Reference</th>
                  <th className="px-5 py-4 text-right font-medium sm:px-6">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {recent.map((r) => (
                  <tr
                    key={r.id}
                    className="border-t transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4 sm:px-6">
                      <div className="font-medium">{r.repaymentNumber}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Repayment
                      </div>
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {dateTime(r.paymentDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {methods[r.paymentMethod] ?? r.paymentMethod}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {r.referenceNumber || "—"}
                    </td>

                    <td className="px-5 py-4 text-right font-semibold sm:px-6">
                      <span className="inline-flex items-center justify-end gap-1 text-emerald-600">
                        {money(r.amount, currency)}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
