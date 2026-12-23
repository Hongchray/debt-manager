
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm, LoginLogo } from "./login-form";
import { ShieldCheck } from "lucide-react";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
      </div>

      {/* Modal overlay */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />

      {/* Login modal */}
      <div className="relative z-10 w-full max-w-md">
        <div className="rounded-2xl border border-white/20 bg-white p-8 shadow-2xl">
          <LoginLogo />

          <div className="mt-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Sign in to access your Debt Manager.
            </p>
          </div>

          <div className="mt-8">
            <LoginForm />
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 border-t pt-5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4" />
            <span>Your account is protected</span>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Personal Debt Management System
        </p>
      </div>
    </main>
  );
}
