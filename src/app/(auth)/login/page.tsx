"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { loginSchema } from "@/lib/validations";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.errors.forEach(e => { if (e.path[0]) errs[e.path[0] as string] = e.message; });
      setErrors(errs);
      return;
    }

    setLoading(true);
    const res = await signIn("credentials", { ...form, redirect: false });
    setLoading(false);

    if (res?.error) {
      toast.error("Invalid email or password");
    } else {
      router.push("/feed");
      router.refresh();
    }
  };

  return (
    <div style={{
      width: "100%", maxWidth: 380, background: "var(--bg-card)",
      border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
      padding: "32px 28px", boxShadow: "var(--shadow)",
      animation: "slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
    }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 6 }}>
        Welcome back
      </h1>
      <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 24 }}>
        Sign in to your Ilearn account
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          error={errors.email}
          autoComplete="email"
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          error={errors.password}
          autoComplete="current-password"
        />

        <Button type="submit" loading={loading} size="lg" style={{ width: "100%", marginTop: 4 }}>
          Sign in
        </Button>
      </form>

      <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--text-secondary)" }}>
        No account?{" "}
        <Link href="/register" style={{ color: "var(--text-primary)", fontWeight: 500 }}>
          Create one
        </Link>
      </p>
    </div>
  );
}
