"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--bg-card)",
            color: "var(--text-primary)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            fontSize: "14px",
            fontFamily: "var(--font-sans)",
            boxShadow: "var(--shadow-lg)",
            padding: "10px 14px",
          },
          success: {
            iconTheme: { primary: "var(--green)", secondary: "#fff" },
          },
          error: {
            iconTheme: { primary: "var(--red)", secondary: "#fff" },
          },
        }}
      />
    </SessionProvider>
  );
}
