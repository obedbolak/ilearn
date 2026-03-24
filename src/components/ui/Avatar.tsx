import { User } from "lucide-react";

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: number;
}

export function Avatar({ src, name, size = 36 }: AvatarProps) {
  const initials = name
    ? name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  if (src) {
    return (
      <img
        src={src}
        alt={name ?? ""}
        style={{
          width: size, height: size, borderRadius: "50%",
          objectFit: "cover", border: "1.5px solid var(--border)",
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "var(--bg-secondary)", border: "1.5px solid var(--border)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 600, color: "var(--text-secondary)",
      flexShrink: 0,
    }}>
      {name ? initials : <User size={size * 0.44} />}
    </div>
  );
}
