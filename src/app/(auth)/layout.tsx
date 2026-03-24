import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      minHeight: "100dvh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      background: "var(--bg)", padding: "24px",
    }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 32 }}>
        <div style={{
          width: 36, height: 36, background: "var(--accent)", borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <BookOpen size={18} color="white" />
        </div>
        <span style={{ fontWeight: 600, fontSize: 20, letterSpacing: "-0.02em" }}>Ilearn</span>
      </Link>
      {children}
    </div>
  );
}
