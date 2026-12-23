"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";


export async function createRepayment(formData: FormData) {
  await requireUser();

  const debtId = String(formData.get("debtId") ?? "");
  const amount = Number(formData.get("amount"));
  const paymentDate = new Date(
    String(formData.get("paymentDate") ?? "")
  );
  const paymentMethod = String(formData.get("paymentMethod") ?? "");
  const referenceNumber = String(formData.get("referenceNumber") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  const receiptFile = formData.get("receiptImage");

  if (!debtId || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid repayment amount.");
  }

  if (!Number.isFinite(paymentDate.getTime())) {
    throw new Error("Invalid payment date.");
  }

  if (!["CASH", "ABA", "OTHER"].includes(paymentMethod)) {
    throw new Error("Invalid payment method.");
  }
  
  // Handle receipt upload and compression
  let receiptImage: string | null = null;

  if (receiptFile instanceof File && receiptFile.size > 0) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(receiptFile.type)) {
      throw new Error("Only JPG, PNG, and WEBP images are allowed.");
    }

    const maxSize = 15 * 1024 * 1024;

    if (receiptFile.size > maxSize) {
      throw new Error("Receipt image must be smaller than 15 MB.");
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "receipt"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const fileName = `${Date.now()}-${randomUUID()}.jpg`;

    const filePath = path.join(uploadDirectory, fileName);

    const buffer = Buffer.from(await receiptFile.arrayBuffer());

    // Compress and convert image to JPEG
    const compressedImage = await sharp(buffer)
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 70,
        mozjpeg: true,
      })
      .toBuffer();

    await writeFile(filePath, compressedImage);

    receiptImage = `/receipt/${fileName}`;
  }


  if (receiptFile instanceof File && receiptFile.size > 0) {
    const allowedTypes: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };

    const extension = allowedTypes[receiptFile.type];

    if (!extension) {
      throw new Error("Only JPG, PNG, and WEBP images are allowed.");
    }

    const maxSize = 15 * 1024 * 1024;

    if (receiptFile.size > maxSize) {
      throw new Error("Receipt image must be smaller than 5 MB.");
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "receipt"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const fileName = `${Date.now()}-${randomUUID()}${extension}`;

    const filePath = path.join(uploadDirectory, fileName);

    const buffer = Buffer.from(await receiptFile.arrayBuffer());

    await writeFile(filePath, buffer);

    receiptImage = `/receipt/${fileName}`;
  }

  await db.$transaction(async (tx) => {
    const debt = await tx.debt.findUnique({
      where: { id: debtId },
      include: { repayments: true },
    });

    if (!debt) {
      throw new Error("Debt not found.");
    }

    const paidAmount = debt.repayments.reduce(
      (total, repayment) => total + Number(repayment.amount),
      0
    );

    const remainingAmount =
      Number(debt.totalAmount) - paidAmount;

    if (amount > remainingAmount + 0.000001) {
      throw new Error("Repayment exceeds the remaining balance.");
    }

    await tx.repayment.create({
      data: {
        repaymentNumber: `RCP-${randomUUID()
          .slice(0, 8)
          .toUpperCase()}`,
        debtId,
        amount,
        paymentDate,
        paymentMethod: paymentMethod as "CASH" | "ABA" | "OTHER",
        referenceNumber: referenceNumber || null,
        receiptImage,
        notes: notes || null,
      },
    });
  });

  revalidatePath("/debt");
  revalidatePath("/repayment");
  revalidatePath(`/debt/${debtId}`);

  redirect(`/debt/${debtId}`);
}

export async function deleteRepayment(formData: FormData) {
  await requireUser();

  const repaymentId = String(
    formData.get("repaymentId") ?? ""
  );

  const debtId = String(
    formData.get("debtId") ?? ""
  );

  if (!repaymentId || !debtId) {
    throw new Error("Invalid repayment information.");
  }

  const repayment = await db.repayment.findFirst({
    where: {
      id: repaymentId,
      debtId,
    },
  });

  if (!repayment) {
    throw new Error("Repayment not found.");
  }

  await db.repayment.delete({
    where: {
      id: repaymentId,
    },
  });

  revalidatePath("/debt");
  revalidatePath("/repayment");
  revalidatePath(`/debt/${debtId}`);

  redirect(`/debt/${debtId}`);
}


export async function updateRepayment(formData: FormData) {
  await requireUser();

  const repaymentId = String(formData.get("repaymentId") ?? "");
  const amount = Number(formData.get("amount"));
  const paymentDate = new Date(
    String(formData.get("paymentDate") ?? "")
  );
  const paymentMethod = String(formData.get("paymentMethod") ?? "");
  const referenceNumber = String(
    formData.get("referenceNumber") ?? ""
  ).trim();
  const notes = String(formData.get("notes") ?? "").trim();

  const receiptFile = formData.get("receiptImage");

  if (!repaymentId || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid repayment information.");
  }

  if (!Number.isFinite(paymentDate.getTime())) {
    throw new Error("Invalid payment date.");
  }

  if (!["CASH", "ABA", "OTHER"].includes(paymentMethod)) {
    throw new Error("Invalid payment method.");
  }

  const existingRepayment = await db.repayment.findUnique({
    where: { id: repaymentId },
  });

  if (!existingRepayment) {
    throw new Error("Repayment not found.");
  }

  let receiptImage = existingRepayment.receiptImage;

  // Upload replacement receipt if provided
  if (receiptFile instanceof File && receiptFile.size > 0) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(receiptFile.type)) {
      throw new Error("Only JPG, PNG, and WEBP images are allowed.");
    }

    if (receiptFile.size > 15 * 1024 * 1024) {
      throw new Error("Receipt image must be smaller than 15 MB.");
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "receipt"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const fileName = `${Date.now()}-${randomUUID()}.jpg`;
    const filePath = path.join(uploadDirectory, fileName);

    const buffer = Buffer.from(
      await receiptFile.arrayBuffer()
    );

    const compressedImage = await sharp(buffer)
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 70,
        mozjpeg: true,
      })
      .toBuffer();

    await writeFile(filePath, compressedImage);

    receiptImage = `/receipt/${fileName}`;
  }

  const debtId = existingRepayment.debtId;

  await db.$transaction(async (tx) => {
    const debt = await tx.debt.findUnique({
      where: { id: debtId },
      include: { repayments: true },
    });

    if (!debt) {
      throw new Error("Debt not found.");
    }

    // Exclude the current repayment from the existing paid amount
    const otherPaidAmount = debt.repayments.reduce(
      (total, repayment) => {
        if (repayment.id === repaymentId) return total;
        return total + Number(repayment.amount);
      },
      0
    );

    const maxAmount = Math.max(
      Number(debt.totalAmount) - otherPaidAmount,
      0
    );

    if (amount > maxAmount + 0.000001) {
      throw new Error("Repayment exceeds the remaining balance.");
    }

    await tx.repayment.update({
      where: { id: repaymentId },
      data: {
        amount,
        paymentDate,
        paymentMethod: paymentMethod as "CASH" | "ABA" | "OTHER",
        referenceNumber: referenceNumber || null,
        notes: notes || null,
        receiptImage,
      },
    });
  });

  revalidatePath("/debt");
  revalidatePath("/repayment");
  revalidatePath(`/debt/${debtId}`);

  redirect(`/debt/${debtId}`);
}
