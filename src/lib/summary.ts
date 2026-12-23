import { Prisma } from "@prisma/client";
import { db } from "./db";

export async function getDashboard() {
  const debt = await db.debt.findFirst({ include: { creditor: true } });
  if (!debt) return null;
  const [sum, recent] = await Promise.all([
    db.repayment.aggregate({ where: { debtId: debt.id }, _sum: { amount: true } }),
    db.repayment.findMany({ where: { debtId: debt.id }, orderBy: { paymentDate: "desc" }, take: 5 }),
  ]);
  const repaid = sum._sum.amount ?? new Prisma.Decimal(0);
  const outstanding = debt.totalAmount.minus(repaid);
  // Round down so 100% only shows when fully paid.
  const progress = repaid.div(debt.totalAmount).times(100).toDecimalPlaces(1, Prisma.Decimal.ROUND_DOWN).toNumber();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh" }).format(new Date());
  const status = outstanding.lte(0) ? "Paid"
    : debt.dueDate && debt.dueDate.toISOString().slice(0, 10) < today ? "Overdue" : "Active";
  return { debt, recent, repaid, outstanding, progress, status } as const;
}
