"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

// export async function deleteDebt(id: string) {
//   const user = await requireUser();

//   await db.debt.deleteMany({
//     where: {
//       id,
//       userId: user,
//     },
//   });

//   revalidatePath("/");
//   revalidatePath("/debt");
// }