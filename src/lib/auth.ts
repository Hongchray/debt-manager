
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function userId() {
  const session = await auth();

  return session?.user?.id ?? null;
}

export async function requireUser() {
  const id = await userId();

  if (!id) {
    redirect("/login");
  }

  return id;
}
