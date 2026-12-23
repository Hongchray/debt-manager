
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// Admin account
const ADMIN_NAME = "Hongchray Song";
const ADMIN_EMAIL = "songhongchray@gmail.com";
const ADMIN_PASSWORD = "Admin@123DM";

// Initial debt
const BORROWER = "Hongchray Song";
const PRINCIPAL = new Prisma.Decimal("1000.00");
const INTEREST = new Prisma.Decimal("0.00");
const BORROWED = new Date("2026-01-01");
const DUE: Date | null = null;

async function main() {
  console.log("Starting database seed...");

  // 1. Create admin account
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const admin = await db.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
    },
  });

  console.log("Admin account ready:", admin.email);

  // 2. Create creditor if not exists
  let creditor = await db.creditor.findFirst({
    where: { fullName: "Mr. Luch Seangeng" },
  });

  if (!creditor) {
    creditor = await db.creditor.create({
      data: {
        fullName: "Mr. Luch Seangeng",
      },
    });
  }

  // 3. Create initial debt if not exists
  const existingDebt = await db.debt.findUnique({
    where: {
      debtNumber: `DEBT-${BORROWED.getUTCFullYear()}-0001`,
    },
  });

  if (!existingDebt) {
    await db.debt.create({
      data: {
        debtNumber: `DEBT-${BORROWED.getUTCFullYear()}-0001`,
        creditorId: creditor.id,
        borrowerName: BORROWER,
        principalAmount: PRINCIPAL,
        interestAmount: INTEREST,
        totalAmount: PRINCIPAL.plus(INTEREST),
        borrowedDate: BORROWED,
        dueDate: DUE,
      },
    });

    console.log("Initial debt created.");
  } else {
    console.log("Initial debt already exists.");
  }

  console.log("Database seed completed successfully!");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
