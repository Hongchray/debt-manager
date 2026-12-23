CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'ABA', 'OTHER');

CREATE TABLE "Creditor" (
  "id" TEXT NOT NULL, "fullName" TEXT NOT NULL, "phone" TEXT, "address" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Creditor_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Debt" (
  "id" TEXT NOT NULL, "debtNumber" TEXT NOT NULL, "creditorId" TEXT NOT NULL,
  "borrowerName" TEXT NOT NULL,
  "principalAmount" DECIMAL(14,2) NOT NULL,
  "interestAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
  "totalAmount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "borrowedDate" DATE NOT NULL, "dueDate" DATE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Debt_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Debt_amounts_check" CHECK ("principalAmount" > 0 AND "interestAmount" >= 0 AND "totalAmount" = "principalAmount" + "interestAmount")
);

CREATE TABLE "Repayment" (
  "id" TEXT NOT NULL, "repaymentNumber" TEXT NOT NULL, "debtId" TEXT NOT NULL,
  "amount" DECIMAL(14,2) NOT NULL,
  "paymentDate" TIMESTAMPTZ(3) NOT NULL,
  "paymentMethod" "PaymentMethod" NOT NULL,
  "referenceNumber" TEXT, "receiptImage" TEXT, "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Repayment_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Repayment_amount_check" CHECK ("amount" > 0)
);

CREATE UNIQUE INDEX "Debt_debtNumber_key" ON "Debt"("debtNumber");
CREATE UNIQUE INDEX "Repayment_repaymentNumber_key" ON "Repayment"("repaymentNumber");
CREATE INDEX "Repayment_debtId_paymentDate_idx" ON "Repayment"("debtId", "paymentDate");

ALTER TABLE "Debt" ADD CONSTRAINT "Debt_creditorId_fkey" FOREIGN KEY ("creditorId") REFERENCES "Creditor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Repayment" ADD CONSTRAINT "Repayment_debtId_fkey" FOREIGN KEY ("debtId") REFERENCES "Debt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
