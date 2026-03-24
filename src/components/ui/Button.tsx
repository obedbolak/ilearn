import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, className, children, disabled, style, ...props }, ref) => {
    const base: React.CSSProperties = {
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      gap: 6, fontWeight: 500, fontFamily: "var(--font-sans)",
      border: "none", cursor: disabled || loading ? "not-allowed" : "pointer",
      transition: "all 0.15s", borderRadius: "var(--radius-sm)",
      opacity: disabled || loading ? 0.6 : 1,
      whiteSpace: "nowrap",
    };

    const variants: Record<string, React.CSSProperties> = {
      primary: { background: "var(--accent)", color: "white" },
      secondary: { background: "var(--bg-secondary)", color: "var(--text-primary)", border: "1px solid var(--border)" },
      ghost: { background: "transparent", color: "var(--text-secondary)" },
      danger: { background: "var(--red-light)", color: "var(--red)", border: "1px solid #fecaca" },
    };

    const sizes: Record<string, React.CSSProperties> = {
      sm: { padding: "5px 10px", fontSize: 13, height: 30 },
      md: { padding: "8px 16px", fontSize: 14, height: 38 },
      lg: { padding: "11px 22px", fontSize: 15, height: 44 },
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        style={{ ...base, ...variants[variant], ...sizes[size], ...style }}
        {...props}
      >
        {loading && <span className="spinner" style={{ width: 14, height: 14 }} />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
