import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "100dvh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", padding: 24,
      background: "var(--bg)",
    }}>
      <div style={{ textAlign: "center", maxWidth: 380 }}>
        <div style={{
          width: 56, height: 56, background: "var(--bg-secondary)",
          borderRadius: "var(--radius-lg)", display: "flex", alignItems: "center",
          justifyContent: "center", margin: "0 auto 24px",
        }}>
          <BookOpen size={24} color="var(--text-muted)" />
        </div>
        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.08em", marginBottom: 8 }}>
          404
        </p>
        <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 10 }}>
          Page not found
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 28 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/feed" style={{
          display: "inline-flex", padding: "9px 20px", background: "var(--accent)",
          color: "white", borderRadius: "var(--radius-sm)", fontSize: 14, fontWeight: 500,
        }}>
          Back to feed
        </Link>
      </div>
    </div>
  );
}
