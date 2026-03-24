import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "9px 12px", fontSize: 14,
  background: "var(--bg-card)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
  outline: "none", transition: "border-color 0.15s",
  fontFamily: "var(--font-sans)",
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, style, ...props }, ref) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>
          {label}
        </label>
      )}
      <input
        ref={ref}
        style={{ ...inputStyle, borderColor: error ? "var(--red)" : "var(--border)", ...style }}
        onFocus={e => { if (!error) e.target.style.borderColor = "var(--accent)"; }}
        onBlur={e => { if (!error) e.target.style.borderColor = "var(--border)"; }}
        {...props}
      />
      {error && <p style={{ fontSize: 12, color: "var(--red)" }}>{error}</p>}
    </div>
  )
);
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, style, ...props }, ref) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        style={{
          ...inputStyle, resize: "vertical", minHeight: 90,
          borderColor: error ? "var(--red)" : "var(--border)", ...style,
        }}
        onFocus={e => { if (!error) e.target.style.borderColor = "var(--accent)"; }}
        onBlur={e => { if (!error) e.target.style.borderColor = "var(--border)"; }}
        {...props}
      />
      {error && <p style={{ fontSize: 12, color: "var(--red)" }}>{error}</p>}
    </div>
  )
);
Textarea.displayName = "Textarea";
